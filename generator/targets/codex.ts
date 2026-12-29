import { build, type PlistValue } from "plist";
import { composite, rgbToHex } from "../colorUtils";
import { colorToHex, resolveColor } from "../palette";
import { resolveSyntaxColor } from "../syntaxMapping";
import type {
	Palette,
	ScopeEntry,
	SyntaxMapping,
	UIMapping,
	VariantName,
} from "../types";
import { VARIANT_DISPLAY_NAMES } from "../types";
import { resolveUIColor } from "../uiMapping";

/** TextMate scopes for the Codex CLI's syntax highlighter and diff renderer. */
export function generateCodexTheme(
	variant: VariantName,
	palette: Palette,
	ui: UIMapping,
	syntax: SyntaxMapping,
	scopes: ScopeEntry[],
): string {
	const base = resolveColor(palette, ui.background.base);
	const settings: PlistValue[] = [
		{
			settings: {
				background: colorToHex(base),
				foreground: resolveUIColor(ui, palette, "text", "primary"),
			},
		},
	];

	const styles = syntax.fontStyles ?? {};
	for (const { name, scope, syntaxRole } of scopes) {
		// Give diff lines their own background without tinting other selectors
		// in the same rule, such as markup.strikethrough.
		const selectors = scope.filter(
			(s) => s !== "markup.deleted" && s !== "markup.inserted",
		);
		if (!selectors.length) continue;
		// syntax.json uses short keys for the emphasis group.
		const style =
			styles[syntaxRole] ?? styles[syntaxRole.replace(/^emphasis\./, "")];
		const fontStyle = [
			style?.fontStyle === "italic" && "italic",
			style?.fontWeight === "bold" && "bold",
		]
			.filter(Boolean)
			.join(" ");
		settings.push({
			name,
			scope: selectors.join(", "),
			settings: {
				foreground: resolveSyntaxColor(syntax, palette, syntaxRole),
				...(fontStyle && { fontStyle }),
			},
		});
	}

	// Codex reads the RGB channels directly, so blend each tint over the
	// terminal background before writing it to the plist.
	function diff(scope: string, role: string) {
		const color = resolveColor(palette, role);
		return {
			scope,
			settings: {
				foreground: colorToHex(color),
				background: `#${rgbToHex(...composite(color.rgb, 0.1, base.rgb))}`,
			},
		};
	}

	settings.push(
		{
			scope: "markup.inline.raw.string.markdown, markup.raw.inline.markdown",
			settings: { foreground: resolveUIColor(ui, palette, "text", "accent") },
		},
		diff("markup.inserted", ui.vcs.added),
		diff("markup.deleted", ui.vcs.deleted),
	);
	const theme = { name: VARIANT_DISPLAY_NAMES[variant], settings };
	return `${build(theme, { indent: "\t" })}\n`;
}
