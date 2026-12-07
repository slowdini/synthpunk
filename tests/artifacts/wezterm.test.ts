import { describe, expect, test } from "bun:test";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
	VARIANT_DISPLAY_NAMES,
	VARIANT_TYPE,
	VARIANTS,
} from "../../generator/types";
import {
	ansiTier,
	expectLegible,
	flatten,
	palette,
	RULES,
	textPair,
} from "./pairs";

// These tests parse the committed scheme files the way WezTerm does, rather
// than inspecting the generator's in-memory object. CI's generator sync check
// guarantees the committed files equal `bun run build` output.

const REPO_ROOT = join(import.meta.dir, "../..");
const HEX_COLOR = /^#[0-9A-F]{6}$/i;

type Table = Record<string, unknown>;

function loadScheme(variant: string): Table {
	const filePath = join(
		REPO_ROOT,
		"themes",
		"wezterm",
		`synthpunk-${variant}.toml`,
	);
	return Bun.TOML.parse(readFileSync(filePath, "utf8")) as Table;
}

for (const variant of VARIANTS) {
	describe(`themes/wezterm/synthpunk-${variant}.toml`, () => {
		const scheme = loadScheme(variant);
		const colors = scheme.colors as Table;

		test("has only [colors] and [metadata] at the top level", () => {
			expect(Object.keys(scheme).sort()).toEqual(["colors", "metadata"]);
		});

		// WezTerm refuses to load a scheme without colors.ansi ("scheme is
		// missing ANSI colors").
		test("defines 8 ansi and 8 brights colors directly under [colors]", () => {
			for (const key of ["ansi", "brights"]) {
				const list = colors[key];
				expect(Array.isArray(list)).toBe(true);
				expect(list as string[]).toHaveLength(8);
				for (const color of list as string[]) {
					expect(color).toMatch(HEX_COLOR);
				}
			}
		});

		test("tab bar tab tables contain only bg_color and fg_color", () => {
			const tabBar = colors.tab_bar as Table;
			for (const tab of ["active_tab", "inactive_tab", "new_tab"]) {
				expect(Object.keys(tabBar[tab] as Table).sort()).toEqual([
					"bg_color",
					"fg_color",
				]);
			}
		});

		// WezTerm names a scheme from metadata.name, else the file stem. The
		// README tells users to set color_scheme to the display name.
		test("text colors meet the legibility rules", () => {
			const pal = palette(variant);
			const bg = String(colors.background);
			const ansi = [
				...(colors.ansi as string[]),
				...(colors.brights as string[]),
			];
			const tabBar = colors.tab_bar as Record<string, Table>;
			const pairs = [
				textPair("foreground", String(colors.foreground), bg, pal),
				...ansi.flatMap((color, i) => {
					const tier = ansiTier(i, VARIANT_TYPE[variant] === "dark");
					return tier ? [textPair(`ansi ${i}`, color, bg, pal, tier)] : [];
				}),
				...["active_tab", "inactive_tab", "new_tab"].map((tab) =>
					textPair(
						`tab_bar.${tab}`,
						String(tabBar[tab].fg_color),
						String(tabBar[tab].bg_color),
						pal,
					),
				),
				textPair(
					"cursor_fg on cursor_bg",
					String(colors.cursor_fg),
					String(colors.cursor_bg),
					pal,
					RULES.fills.tier,
				),
				textPair(
					"selection_fg on selection_bg",
					String(colors.selection_fg),
					flatten(String(colors.selection_bg), bg),
					pal,
				),
			];
			expectLegible(pairs);
		});

		test("metadata.name is the display name used in the README", () => {
			expect((scheme.metadata as Table)?.name).toBe(
				VARIANT_DISPLAY_NAMES[variant],
			);
		});
	});
}

const NVIM = process.env.NVIM_BIN ?? Bun.which("nvim");

function runPluginLua(luaBody: string): Record<string, unknown> {
	const dir = mkdtempSync(join(tmpdir(), "synthpunk-wezterm-lua-"));
	const outFile = join(dir, "out.json");
	const pluginPath = join(REPO_ROOT, "themes", "wezterm", "plugin", "init.lua");
	const script = [
		`local plugin_path = ${JSON.stringify(pluginPath)}`,
		`local out_file = ${JSON.stringify(outFile)}`,
		luaBody,
		`local f = assert(io.open(out_file, "w"))`,
		`f:write(vim.json.encode(result))`,
		`f:close()`,
	].join("\n");
	try {
		const proc = Bun.spawnSync(
			[
				NVIM as string,
				"--headless",
				"--clean",
				"-c",
				`lua ${script}`,
				"-c",
				"qa!",
			],
			{
				stdout: "pipe",
				stderr: "pipe",
				env: { ...process.env, NVIM_LOG_FILE: join(dir, "nvim.log") },
			},
		);
		if (proc.exitCode !== 0) {
			throw new Error(
				proc.stderr.toString() || `nvim exited with ${proc.exitCode}`,
			);
		}
		return JSON.parse(readFileSync(outFile, "utf8")) as Record<string, unknown>;
	} finally {
		rmSync(dir, { recursive: true, force: true });
	}
}

describe("themes/wezterm plugin package", () => {
	test("themes/wezterm/LICENSE exists and byte-matches root LICENSE", () => {
		const licensePath = join(REPO_ROOT, "themes", "wezterm", "LICENSE");
		expect(existsSync(licensePath)).toBe(true);
		expect(readFileSync(licensePath)).toEqual(
			readFileSync(join(REPO_ROOT, "LICENSE")),
		);
	});

	test("themes/wezterm/plugin/init.lua exists", () => {
		expect(
			existsSync(join(REPO_ROOT, "themes", "wezterm", "plugin", "init.lua")),
		).toBe(true);
	});

	describe.skipIf(!NVIM)("Lua execution of plugin/init.lua", () => {
		test("registers all 4 schemes matching .toml files and defaults to Synthpunk Pastel Dark", () => {
			const res = runPluginLua(`
package.loaded["wezterm"] = { gui = { get_appearance = function() return "Dark" end } }
local plugin = dofile(plugin_path)
local config = {}
plugin.apply_to_config(config)
result = config
`);
			expect(res.color_scheme).toBe("Synthpunk Pastel Dark");
			const schemes = res.color_schemes as Record<string, Table>;
			for (const variant of VARIANTS) {
				const displayName = VARIANT_DISPLAY_NAMES[variant];
				const tomlColors = loadScheme(variant).colors as Table;
				const luaScheme = schemes[displayName];
				expect(luaScheme).toBeDefined();
				expect(luaScheme.foreground).toBe(tomlColors.foreground);
				expect(luaScheme.background).toBe(tomlColors.background);
				expect(luaScheme.ansi).toEqual(tomlColors.ansi);
				expect(luaScheme.brights).toEqual(tomlColors.brights);
			}
		});

		test("respects explicit opts.variant", () => {
			const res = runPluginLua(`
package.loaded["wezterm"] = { gui = { get_appearance = function() return "Dark" end } }
local plugin = dofile(plugin_path)
local config = {}
plugin.apply_to_config(config, { variant = "neon-light" })
result = { color_scheme = config.color_scheme }
`);
			expect(res.color_scheme).toBe("Synthpunk Neon Light");
		});

		test("supports opts.sync with opts.family across Dark, Light, and nil wezterm.gui", () => {
			const res = runPluginLua(`
local function run_case(gui_stub)
	package.loaded["wezterm"] = { gui = gui_stub }
	local plugin = dofile(plugin_path)
	local config = {}
	plugin.apply_to_config(config, { sync = true, family = "neon" })
	return config.color_scheme
end
result = {
	dark = run_case({ get_appearance = function() return "Dark" end }),
	light = run_case({ get_appearance = function() return "Light" end }),
	nogui = run_case(nil),
}
`);
			expect(res).toEqual({
				dark: "Synthpunk Neon Dark",
				light: "Synthpunk Neon Light",
				nogui: "Synthpunk Neon Dark",
			});
		});
	});
});
