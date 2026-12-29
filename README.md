<p align="center">
  <img src="assets/readme.png"
    alt="synthpunk — High-energy synthwave color schemes"
    width="845" />
</p>

# Synthpunk

High-energy synthwave-inspired color themes with two families — **Pastel** and **Neon** — each with dark and light variants. For VS Code, Zed, Neovim, WezTerm, Starship, Claude Code, ChatGPT desktop, and the Codex CLI.

Find all the colors for every variant in [`palette/`](palette/).

![Synthpunk — the same code across all four variants](assets/hero.png)

<details>
<summary><h2>Preview</h2></summary>

Syntax highlighting across all four variants (click any image for full size):

### Pastel Dark

| React / TSX | Python | Rust | C# |
| ----------- | ------ | ---- | -- |
| <a href="assets/sample-react-pastel-dark.png"><img src="assets/sample-react-pastel-dark.png" alt="Synthpunk Pastel Dark — React / TSX" width="200" /></a> | <a href="assets/sample-python-pastel-dark.png"><img src="assets/sample-python-pastel-dark.png" alt="Synthpunk Pastel Dark — Python" width="200" /></a> | <a href="assets/sample-rust-pastel-dark.png"><img src="assets/sample-rust-pastel-dark.png" alt="Synthpunk Pastel Dark — Rust" width="200" /></a> | <a href="assets/sample-csharp-pastel-dark.png"><img src="assets/sample-csharp-pastel-dark.png" alt="Synthpunk Pastel Dark — C#" width="200" /></a> |

### Pastel Light

| React / TSX | Python | Rust | C# |
| ----------- | ------ | ---- | -- |
| <a href="assets/sample-react-pastel-light.png"><img src="assets/sample-react-pastel-light.png" alt="Synthpunk Pastel Light — React / TSX" width="200" /></a> | <a href="assets/sample-python-pastel-light.png"><img src="assets/sample-python-pastel-light.png" alt="Synthpunk Pastel Light — Python" width="200" /></a> | <a href="assets/sample-rust-pastel-light.png"><img src="assets/sample-rust-pastel-light.png" alt="Synthpunk Pastel Light — Rust" width="200" /></a> | <a href="assets/sample-csharp-pastel-light.png"><img src="assets/sample-csharp-pastel-light.png" alt="Synthpunk Pastel Light — C#" width="200" /></a> |

### Neon Dark

| React / TSX | Python | Rust | C# |
| ----------- | ------ | ---- | -- |
| <a href="assets/sample-react-neon-dark.png"><img src="assets/sample-react-neon-dark.png" alt="Synthpunk Neon Dark — React / TSX" width="200" /></a> | <a href="assets/sample-python-neon-dark.png"><img src="assets/sample-python-neon-dark.png" alt="Synthpunk Neon Dark — Python" width="200" /></a> | <a href="assets/sample-rust-neon-dark.png"><img src="assets/sample-rust-neon-dark.png" alt="Synthpunk Neon Dark — Rust" width="200" /></a> | <a href="assets/sample-csharp-neon-dark.png"><img src="assets/sample-csharp-neon-dark.png" alt="Synthpunk Neon Dark — C#" width="200" /></a> |

### Neon Light

| React / TSX | Python | Rust | C# |
| ----------- | ------ | ---- | -- |
| <a href="assets/sample-react-neon-light.png"><img src="assets/sample-react-neon-light.png" alt="Synthpunk Neon Light — React / TSX" width="200" /></a> | <a href="assets/sample-python-neon-light.png"><img src="assets/sample-python-neon-light.png" alt="Synthpunk Neon Light — Python" width="200" /></a> | <a href="assets/sample-rust-neon-light.png"><img src="assets/sample-rust-neon-light.png" alt="Synthpunk Neon Light — Rust" width="200" /></a> | <a href="assets/sample-csharp-neon-light.png"><img src="assets/sample-csharp-neon-light.png" alt="Synthpunk Neon Light — C#" width="200" /></a> |

</details>

<details>
<summary><h2>In action</h2></summary>

Screenshots of the Neon variants in VS Code and the Pastel variants in Zed (click any image for full size):

<table>
  <tr><th>VS Code — Neon Dark</th><th>VS Code — Neon Light</th></tr>
  <tr>
    <td><a href="assets/vscode-neon-dark.png"><img src="assets/vscode-neon-dark.png" alt="Synthpunk Neon Dark in VS Code" width="420" /></a></td>
    <td><a href="assets/vscode-neon-light.png"><img src="assets/vscode-neon-light.png" alt="Synthpunk Neon Light in VS Code" width="420" /></a></td>
  </tr>
  <tr><th>Zed — Pastel Dark</th><th>Zed — Pastel Light</th></tr>
  <tr>
    <td><a href="assets/zed-pastel-dark.png"><img src="assets/zed-pastel-dark.png" alt="Synthpunk Pastel Dark in Zed" width="420" /></a></td>
    <td><a href="assets/zed-pastel-light.png"><img src="assets/zed-pastel-light.png" alt="Synthpunk Pastel Light in Zed" width="420" /></a></td>
  </tr>
</table>

</details>

## Installation

The VS Code and Zed extensions are **not yet on their marketplaces** (listings are coming soon) — for now, install them as developer extensions from a clone of this repo. Download individual files for WezTerm, Starship, ChatGPT desktop, and the Codex CLI from [GitHub releases](https://github.com/slowdini/synthpunk/releases).

For VS Code, Zed, and Neovim, start by cloning the repo:

```sh
git clone https://github.com/slowdini/synthpunk.git
```

### VS Code

1. Copy or symlink `themes/vscode/` into `~/.vscode/extensions/`
2. Restart VS Code
3. Run `Preferences: Color Theme` and pick a variant

See [`themes/vscode/README.md`](themes/vscode/README.md) for details.

### Zed

1. Open **Extensions** in Zed (or run `zed: extensions`)
2. Click **Install Dev Extension** (or run `zed: install dev extension`)
3. Select the `themes/zed/` directory
4. Pick a variant from the theme picker (`theme selector: toggle`)

See [`themes/zed/README.md`](themes/zed/README.md) for details.

### Neovim

Copy the colorscheme files from the clone into your Neovim config:

```sh
cp -r synthpunk/themes/neovim/colors synthpunk/themes/neovim/lua ~/.config/nvim/
```

Then load a variant:

```lua
vim.cmd("colorscheme synthpunk-pastel-dark")
```

Variants: `synthpunk-pastel-dark`, `synthpunk-pastel-light`, `synthpunk-neon-dark`, `synthpunk-neon-light`. See [`themes/neovim/README.md`](themes/neovim/README.md) for details.

### WezTerm

```sh
mkdir -p ~/.config/wezterm/colors
curl -fsSL https://github.com/slowdini/synthpunk/releases/latest/download/synthpunk-pastel-dark.toml -o ~/.config/wezterm/colors/synthpunk-pastel-dark.toml
```

Then set `config.color_scheme = 'Synthpunk Pastel Dark'` in your `wezterm.lua`. The other variants download the same way (`synthpunk-pastel-light.toml`, `synthpunk-neon-dark.toml`, `synthpunk-neon-light.toml`). See [`themes/wezterm/README.md`](themes/wezterm/README.md) for all variants.

### Starship

```sh
curl -fsSL https://github.com/slowdini/synthpunk/releases/latest/download/starship.toml -o ~/.config/starship.toml
```

The default variant is `synthpunk_pastel_dark`. To switch, change the `palette =` line to `synthpunk_pastel_light`, `synthpunk_neon_dark`, or `synthpunk_neon_light`. Icons require a [Nerd Font](https://www.nerdfonts.com/). See [`themes/starship/README.md`](themes/starship/README.md) for details.

### Claude Code

One plugin paints the Claude desktop app in Synthpunk Pastel or Neon, and adds the four variants to `/theme` in the terminal. At the prompt of a Claude Code terminal session:

```text
/plugin install synthpunk --marketplace slowdini/synthpunk
```

In the desktop app, click **+** next to the prompt box, then **Plugins**. Choose **Add marketplace**, enter `slowdini/synthpunk`, then choose **Add plugin**.

The plugin's **Look** option chooses Pastel or Neon for the desktop app. In the terminal, run `/theme` and pick a Synthpunk entry, then pair it with the matching terminal theme. See [`themes/claude/README.md`](themes/claude/README.md) for details.

### ChatGPT desktop

Under **Settings → Appearance**, use **Copy theme** to save your current theme first. Synthpunk sets the UI and code fonts to the app defaults and uses the built-in Rose Pine preset for syntax highlighting.

Copy a [Synthpunk import string](themes/chatgpt/README.md) and paste it into **Import** for the matching light or dark theme. Import both variants of a family and select **System** to switch automatically. Reimport the strings to pick up palette updates.

### Codex CLI

To install all four [TextMate themes](themes/codex/), run these commands at the root of a Synthpunk clone.

```sh
theme_dir="${CODEX_HOME:-$HOME/.codex}/themes"
mkdir -p "$theme_dir"
cp themes/codex/synthpunk-*.tmTheme "$theme_dir/"
```

Or download individual `.tmTheme` files from [GitHub releases](https://github.com/slowdini/synthpunk/releases) into the same directory. In a new Codex session, run `/theme` and choose a variant such as `synthpunk-pastel-dark`.

The CLI uses the theme for code and diffs. Pair it with the matching [terminal color scheme](themes/wezterm/README.md) for the background. Use a truecolor terminal for the closest match.

## Development

```sh
bun install          # install dependencies
bun run build        # regenerate all theme artifacts from palette/
bun run assets       # rebuild themes and README images (requires Chrome/Chromium)
bun test             # run tests
bun run check        # lint + typecheck
bun run format       # auto-format
```

All theme files under `themes/` are generated from `palette/` by the generator. Never edit them directly — edit `palette/` and `generator/`, then run `bun run build`. To rebuild the themes and README images in one step, run `bun run assets`. See [`assets/generate/`](assets/generate/) for browser requirements and rendering details.

## License

[MIT](LICENSE)
