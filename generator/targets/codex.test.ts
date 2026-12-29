import { expect, test } from "bun:test";
import { join } from "node:path";
import { parse } from "plist";
import { loadPalette } from "../palette";
import { loadSyntaxMapping } from "../syntaxMapping";
import { loadUIMapping } from "../uiMapping";
import { generateCodexTheme } from "./codex";

const dir = join(import.meta.dir, "../../palette");

test("TextMate combines font styles, escapes names and joins multiple selectors", () => {
	const palette = loadPalette(dir, "pastel-light");
	const syntax = loadSyntaxMapping(dir);
	syntax.fontStyles = {
		"functions.method": { fontStyle: "italic", fontWeight: "bold" },
	};
	const xml = generateCodexTheme(
		"pastel-light",
		palette,
		loadUIMapping(dir),
		syntax,
		[
			{
				name: "Methods & <calls>",
				scope: ["meta.method", "meta.method-call"],
				syntaxRole: "functions.method",
			},
		],
	);
	expect(parse(xml)).toMatchObject({
		settings: expect.arrayContaining([
			{
				name: "Methods & <calls>",
				scope: "meta.method, meta.method-call",
				settings: {
					fontStyle: "italic bold",
					foreground: `#${palette.colors.sky.hex}`,
				},
			},
		]),
	});
});
