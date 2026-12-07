import { adjustBrightness, rgbToHex } from "../colorUtils";
import { colorToHex, resolveColor } from "../palette";
import type {
	Palette,
	TerminalMapping,
	UIMapping,
	VariantName,
} from "../types";
import { VARIANT_DISPLAY_NAMES, VARIANT_TYPE, VARIANTS } from "../types";

interface WeztermTab {
	bg_color: string;
	fg_color: string;
}

interface WeztermTabBar {
	background: string;
	active_tab: WeztermTab;
	inactive_tab: WeztermTab;
	new_tab: WeztermTab;
}

export interface WeztermTheme {
	foreground: string;
	background: string;
	cursor_bg: string;
	cursor_fg: string;
	cursor_border: string;
	selection_fg: string;
	selection_bg: string;
	scrollbar_thumb: string;
	split: string;
	compose_cursor: string;
	tab_bar: WeztermTabBar;
	ansi: string[];
	brights: string[];
}

function hex(palette: Palette, colorName: string): string {
	const color = resolveColor(palette, colorName);
	return colorToHex(color);
}

// "Bright" means more emphasized than the base color: lighter on a dark
// background, darker on a light one, so it only ever gains contrast.
function brightHex(
	palette: Palette,
	colorName: string,
	isDark: boolean,
	factor = 0.2,
): string {
	const color = resolveColor(palette, colorName);
	const emphasized = adjustBrightness(
		color.rgb,
		factor,
		isDark ? "lighten" : "dim",
	);
	return `#${rgbToHex(...emphasized)}`;
}

function buildAnsiColors(
	palette: Palette,
	isDark: boolean,
	uiMapping: UIMapping,
): string[] {
	const t = uiMapping.terminal;
	const ansi0 = isDark ? hex(palette, "crust") : hex(palette, t.black);
	const ansi7 = hex(palette, t.white);

	return [
		ansi0,
		hex(palette, t.red),
		hex(palette, t.green),
		hex(palette, t.yellow),
		hex(palette, t.blue),
		hex(palette, t.magenta),
		hex(palette, t.cyan),
		ansi7,
	];
}

function buildBrightColors(
	palette: Palette,
	isDark: boolean,
	uiMapping: UIMapping,
): string[] {
	const t = uiMapping.terminal;
	const bright0 = isDark ? hex(palette, "subtext0") : hex(palette, "subtext1");
	const bright7 = hex(palette, t.bright_white);

	return [
		bright0,
		brightHex(palette, t.red, isDark),
		brightHex(palette, t.green, isDark),
		brightHex(palette, t.yellow, isDark),
		brightHex(palette, t.blue, isDark),
		brightHex(palette, t.magenta, isDark),
		brightHex(palette, t.cyan, isDark),
		bright7,
	];
}

export function generateWeztermTheme(
	variant: VariantName,
	palette: Palette,
	uiMapping: UIMapping,
	terminalMapping: TerminalMapping,
): WeztermTheme {
	const isDark = VARIANT_TYPE[variant] === "dark";
	const tm = terminalMapping;

	const selectionRgb = resolveColor(palette, tm.selection.bg).rgb;
	const selectionBg = `rgba(${selectionRgb.join(", ")}, ${tm.selection.bg_alpha})`;

	return {
		foreground: hex(palette, "text"),
		background: hex(palette, "base"),
		cursor_bg: hex(palette, tm.cursor.bg),
		cursor_fg: hex(palette, tm.cursor.fg),
		cursor_border: hex(palette, tm.cursor.border),
		selection_fg: hex(palette, tm.selection.fg),
		selection_bg: selectionBg,
		scrollbar_thumb: hex(palette, tm.scrollbar.thumb),
		split: hex(palette, tm.split),
		compose_cursor: hex(palette, tm.compose_cursor),
		tab_bar: {
			background: hex(palette, tm.tab_bar.background),
			active_tab: {
				bg_color: hex(palette, tm.tab_bar.active_tab.bg),
				fg_color: hex(palette, tm.tab_bar.active_tab.fg),
			},
			inactive_tab: {
				bg_color: hex(palette, tm.tab_bar.inactive_tab.bg),
				fg_color: hex(palette, tm.tab_bar.inactive_tab.fg),
			},
			new_tab: {
				bg_color: hex(palette, tm.tab_bar.new_tab.bg),
				fg_color: hex(palette, tm.tab_bar.new_tab.fg),
			},
		},
		ansi: buildAnsiColors(palette, isDark, uiMapping),
		brights: buildBrightColors(palette, isDark, uiMapping),
	};
}

export function tomlStringify(name: string, theme: WeztermTheme): string {
	const lines: string[] = [];

	lines.push(`# ${name}`);
	lines.push("");

	// WezTerm names a scheme from metadata.name, falling back to the file stem.
	lines.push("[metadata]");
	lines.push(`name = "${name}"`);
	lines.push("");

	lines.push("[colors]");
	lines.push(`foreground = "${theme.foreground}"`);
	lines.push(`background = "${theme.background}"`);
	lines.push(`cursor_bg = "${theme.cursor_bg}"`);
	lines.push(`cursor_fg = "${theme.cursor_fg}"`);
	lines.push(`cursor_border = "${theme.cursor_border}"`);
	lines.push(`selection_fg = "${theme.selection_fg}"`);
	lines.push(`selection_bg = "${theme.selection_bg}"`);
	lines.push(`scrollbar_thumb = "${theme.scrollbar_thumb}"`);
	lines.push(`split = "${theme.split}"`);
	lines.push(`compose_cursor = "${theme.compose_cursor}"`);
	// Keys must precede the first sub-table header: anything written after
	// `[colors.tab_bar...]` belongs to that sub-table, not to [colors].
	const ansiStr = theme.ansi.map((c) => `"${c}"`).join(", ");
	lines.push(`ansi = [${ansiStr}]`);
	const brightsStr = theme.brights.map((c) => `"${c}"`).join(", ");
	lines.push(`brights = [${brightsStr}]`);
	lines.push("");

	lines.push("[colors.tab_bar]");
	lines.push(`background = "${theme.tab_bar.background}"`);
	lines.push("");

	lines.push("[colors.tab_bar.active_tab]");
	lines.push(`bg_color = "${theme.tab_bar.active_tab.bg_color}"`);
	lines.push(`fg_color = "${theme.tab_bar.active_tab.fg_color}"`);
	lines.push("");

	lines.push("[colors.tab_bar.inactive_tab]");
	lines.push(`bg_color = "${theme.tab_bar.inactive_tab.bg_color}"`);
	lines.push(`fg_color = "${theme.tab_bar.inactive_tab.fg_color}"`);
	lines.push("");

	lines.push("[colors.tab_bar.new_tab]");
	lines.push(`bg_color = "${theme.tab_bar.new_tab.bg_color}"`);
	lines.push(`fg_color = "${theme.tab_bar.new_tab.fg_color}"`);
	lines.push("");

	return lines.join("\n");
}

function toLuaValue(value: unknown, indent = 0): string {
	const pad = "  ".repeat(indent);
	const padInner = "  ".repeat(indent + 1);

	if (typeof value === "string") return JSON.stringify(value);
	if (Array.isArray(value)) {
		const items = value
			.map((v) => `${padInner}${toLuaValue(v, indent + 1)}`)
			.join(",\n");
		return `{\n${items},\n${pad}}`;
	}
	if (value && typeof value === "object") {
		const entries = Object.entries(value as Record<string, unknown>);
		const items = entries
			.map(([k, v]) => {
				const key = /^[a-zA-Z_][a-zA-Z0-9_]*$/.test(k)
					? k
					: `[${JSON.stringify(k)}]`;
				return `${padInner}${key} = ${toLuaValue(v, indent + 1)}`;
			})
			.join(",\n");
		return `{\n${items},\n${pad}}`;
	}
	return "nil";
}

export function stringifyWeztermPluginLua(
	themes: Record<VariantName, WeztermTheme>,
): string {
	const displayNames = Object.fromEntries(
		VARIANTS.map((variant) => [variant, VARIANT_DISPLAY_NAMES[variant]]),
	);
	const lines = [
		"-- Synthpunk WezTerm plugin — generated; do not edit",
		"",
		'local wezterm = require("wezterm")',
		"",
		"local M = {}",
		"",
		`local display_names = ${toLuaValue(displayNames)}`,
		"",
		"local family_variants = {",
		'  pastel = { dark = "pastel-dark", light = "pastel-light" },',
		'  neon = { dark = "neon-dark", light = "neon-light" },',
		"}",
		"",
		`M.schemes = ${toLuaValue(themes)}`,
		"",
		"function M.apply_to_config(config, opts)",
		"  opts = opts or {}",
		"  config.color_schemes = config.color_schemes or {}",
		"  for variant, scheme in pairs(M.schemes) do",
		"    config.color_schemes[display_names[variant]] = scheme",
		"  end",
		"",
		"  local selected = opts.variant",
		"  if opts.sync then",
		'    local appearance = wezterm.gui and wezterm.gui.get_appearance() or "Dark"',
		'    local is_dark = appearance:find("Dark") ~= nil',
		'    local pair = opts.sync_variants or family_variants[opts.family or "pastel"] or family_variants.pastel',
		"    selected = is_dark and pair.dark or pair.light",
		"  end",
		"  if not selected or not display_names[selected] then",
		'    selected = "pastel-dark"',
		"  end",
		"",
		"  config.color_scheme = display_names[selected]",
		"end",
		"",
		"return M",
		"",
	];

	return lines.join("\n");
}
