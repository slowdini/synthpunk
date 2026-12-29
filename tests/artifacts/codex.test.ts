import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { parse } from "plist";
import { composite, rgbToHex } from "../../generator/colorUtils";
import {
	loadScopes,
	loadSyntaxMapping,
	resolveSyntaxColor,
} from "../../generator/syntaxMapping";
import { VARIANT_DISPLAY_NAMES, VARIANTS } from "../../generator/types";
import { expectLegible, palette, REPO_ROOT, textPair } from "./pairs";

const dir = join(REPO_ROOT, "palette");
const scopes = loadScopes(dir);
const syntax = loadSyntaxMapping(dir);
type Rule = {
	scope?: string;
	settings: { foreground: string; background?: string; fontStyle?: string };
};

for (const variant of VARIANTS) {
	test(`Codex ${variant} covers the shared syntax and both diff backgrounds`, () => {
		const file = join(
			REPO_ROOT,
			"themes/codex",
			`synthpunk-${variant}.tmTheme`,
		);
		const theme = parse(readFileSync(file, "utf8")) as {
			name: string;
			settings: Rule[];
		};
		expect(theme.name).toBe(VARIANT_DISPLAY_NAMES[variant]);
		const pal = palette(variant);
		const base = `#${pal.colors.base.hex}`;
		const [global, ...rules] = theme.settings;
		expect(global).toEqual({
			settings: { background: base, foreground: `#${pal.colors.text.hex}` },
		});
		const matching = (selector: string) =>
			rules.filter((rule) => rule.scope?.split(/,\s*/).includes(selector));
		for (const entry of scopes) {
			const color = resolveSyntaxColor(syntax, pal, entry.syntaxRole);
			for (const scope of entry.scope) {
				expect(
					matching(scope).some((rule) => rule.settings.foreground === color),
				).toBe(true);
			}
		}
		expect(matching("comment")[0].settings.fontStyle).toBe("italic");
		expect(matching("markup.heading")[0].settings.fontStyle).toBe("bold");
		expect(matching("meta.deprecated")[0].settings.background).toBeUndefined();
		expect(
			matching("markup.strikethrough")[0].settings.background,
		).toBeUndefined();
		for (const selector of [
			"markup.inline.raw.string.markdown",
			"markup.raw.inline.markdown",
		]) {
			expect(matching(selector)[0].settings.foreground).toBe(
				`#${pal.colors.teal.hex}`,
			);
		}
		for (const [selector, role] of [
			["markup.inserted", "green"],
			["markup.deleted", "red"],
		]) {
			const matches = matching(selector);
			expect(matches).toHaveLength(1);
			const fg = `#${pal.colors[role].hex}`;
			const tint = composite(pal.colors[role].rgb, 0.1, pal.colors.base.rgb);
			expect(matches[0].settings).toEqual({
				foreground: fg,
				background: `#${rgbToHex(...tint)}`,
			});
		}
		const backgrounds = theme.settings.flatMap(({ settings }) =>
			settings.background ? [settings.background] : [],
		);
		expectLegible(
			theme.settings.flatMap(({ scope, settings }) =>
				backgrounds.map((bg) =>
					textPair(scope ?? "default", settings.foreground, bg, pal),
				),
			),
		);
	});
}
