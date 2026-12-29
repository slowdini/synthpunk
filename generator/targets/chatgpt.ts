import { colorToHex, resolveColor } from "../palette";
import {
	type Palette,
	type UIMapping,
	VARIANT_DISPLAY_NAMES,
	VARIANT_TYPE,
	VARIANTS,
	type VariantName,
} from "../types";
import { resolveUIColor } from "../uiMapping";

/** Each Appearance slot imports a prefixed JSON string for its own mode. */
export function generateChatGPTTheme(
	variant: VariantName,
	palette: Palette,
	ui: UIMapping,
): string {
	const mode = VARIANT_TYPE[variant];
	const theme = {
		accent: resolveUIColor(ui, palette, "text", "accent"),
		accentSource: "custom",
		contrast: mode === "dark" ? 60 : 45,
		fonts: { code: null, ui: null },
		ink: resolveUIColor(ui, palette, "text", "primary"),
		opaqueWindows: true,
		semanticColors: {
			diffAdded: resolveUIColor(ui, palette, "vcs", "added"),
			diffRemoved: resolveUIColor(ui, palette, "vcs", "deleted"),
			skill: colorToHex(resolveColor(palette, "lavender")),
		},
		surface: resolveUIColor(ui, palette, "background", "base"),
	};
	// The importer requires a built-in code theme. Rose Pine supports both modes.
	return `codex-theme-v1:${JSON.stringify({ codeThemeId: "rose-pine", theme, variant: mode })}`;
}

export function chatGPTReadme(themes: Record<VariantName, string>): string {
	const sections = VARIANTS.map((variant) =>
		[
			`## ${VARIANT_DISPLAY_NAMES[variant]}`,
			"",
			"```text",
			themes[variant],
			"```",
		].join("\n"),
	);
	return `# Synthpunk for ChatGPT desktop

In **Settings → Appearance**, use **Copy theme** to save your current settings first. Importing replaces the selected mode’s theme, including any custom fonts. Synthpunk uses the app’s default fonts, an opaque sidebar and the built-in Rose Pine theme for syntax highlighting.

1. Copy one of the strings below, including the \`codex-theme-v1:\` prefix.
2. Choose **Import** for the matching light or dark theme and paste the string. If you only see one theme, turn on **Separate light and dark modes**.
3. To follow your system, import both variants of a family and choose **System**. Reapply any custom fonts after importing.

Each string is also available as a \`.txt\` file on [GitHub Releases](https://github.com/slowdini/synthpunk/releases). To update, import the new string.

${sections.join("\n\n")}
`;
}
