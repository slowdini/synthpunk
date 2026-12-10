# Synthpunk for Neovim

A Neovim colorscheme generated from the [Synthpunk](https://github.com/slowdini/synthpunk) palette, with Tree-sitter, LSP, diagnostic, and terminal highlight support.

## Variants

- `synthpunk-pastel-dark` — Pastel dark mode (cool, nocturnal vaporwave)
- `synthpunk-pastel-light` — Pastel light mode (warm, dreamy vaporwave)
- `synthpunk-neon-dark` — Neon dark mode (vivid vaporwave neon)
- `synthpunk-neon-light` — Neon light mode (bright vaporwave neon)

## Installation

### lazy.nvim

```lua
{
	"slowdini/synthpunk.nvim",
	lazy = false,
	priority = 1000,
	config = function()
		vim.cmd.colorscheme("synthpunk-pastel-dark")
	end,
}
```

### Neovim 0.12 (`vim.pack`)

```lua
vim.pack.add({ "https://github.com/slowdini/synthpunk.nvim" })
vim.cmd.colorscheme("synthpunk-pastel-dark")
```

### Manual Copy

Copy `colors/` and `lua/` into your Neovim configuration directory without a plugin manager:

```sh
git clone https://github.com/slowdini/synthpunk /tmp/synthpunk
cp -r /tmp/synthpunk/themes/neovim/colors /tmp/synthpunk/themes/neovim/lua ~/.config/nvim/
```

Then activate a variant in `init.lua`:

```lua
vim.cmd.colorscheme("synthpunk-pastel-dark")
```

## Requirements

- Neovim >= 0.8 (for `vim.api.nvim_set_hl`)
- `termguicolors` enabled (set automatically by the colorscheme)
