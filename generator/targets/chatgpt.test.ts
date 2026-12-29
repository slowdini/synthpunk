import { expect, test } from "bun:test";
import { join } from "node:path";
import { loadPalette } from "../palette";
import { loadUIMapping } from "../uiMapping";
import { generateChatGPTTheme } from "./chatgpt";

const dir = join(import.meta.dir, "../../palette");

test("desktop colors follow the UI mapping, including the custom accent and diff markers", () => {
	const ui = loadUIMapping(dir);
	ui.text.accent = "pink";
	ui.vcs.added = "sky";
	const palette = loadPalette(dir, "neon-dark");
	const sample = generateChatGPTTheme("neon-dark", palette, ui);
	const { theme } = JSON.parse(sample.slice("codex-theme-v1:".length));
	expect(theme.accentSource).toBe("custom");
	expect(theme.accent).toBe(`#${palette.colors.pink.hex}`);
	expect(theme.semanticColors.diffAdded).toBe(`#${palette.colors.sky.hex}`);
	expect(theme.semanticColors.diffRemoved).toBe(`#${palette.colors.red.hex}`);
	expect(theme.semanticColors.skill).toBe(`#${palette.colors.lavender.hex}`);
});
