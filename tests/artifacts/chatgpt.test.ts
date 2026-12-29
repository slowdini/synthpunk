import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
	VARIANT_DISPLAY_NAMES,
	VARIANT_TYPE,
	VARIANTS,
} from "../../generator/types";
import { expectLegible, palette, REPO_ROOT, textPair } from "./pairs";

const dir = join(REPO_ROOT, "themes/chatgpt");
const prefix = "codex-theme-v1:";

for (const variant of VARIANTS) {
	test(`ChatGPT ${variant} uses the same complete share string in the file and README`, () => {
		const share = readFileSync(
			join(dir, `synthpunk-${variant}.txt`),
			"utf8",
		).trim();
		expect(share).toMatch(/^codex-theme-v1:\{.*\}$/);
		const readme = readFileSync(join(dir, "README.md"), "utf8");
		expect(readme).toContain(
			`## ${VARIANT_DISPLAY_NAMES[variant]}\n\n\`\`\`text\n${share}\n\`\`\``,
		);

		const pal = palette(variant);
		const mode = VARIANT_TYPE[variant];
		const data = JSON.parse(share.slice(prefix.length));
		const hex = (name: string) => `#${pal.colors[name].hex}`;
		expect(data).toEqual({
			variant: mode,
			codeThemeId: "rose-pine",
			theme: {
				accent: hex("teal"),
				accentSource: "custom",
				contrast: mode === "dark" ? 60 : 45,
				fonts: { code: null, ui: null },
				ink: hex("text"),
				opaqueWindows: true,
				semanticColors: {
					diffAdded: hex("green"),
					diffRemoved: hex("red"),
					skill: hex("lavender"),
				},
				surface: hex("base"),
			},
		});
		const { ink, surface, accent, semanticColors } = data.theme;
		expectLegible([
			textPair("foreground", ink, surface, pal, "body"),
			...Object.entries<string>({ accent, ...semanticColors }).map(
				([key, fg]) => textPair(key, fg, surface, pal, "accent"),
			),
		]);
	});
}
