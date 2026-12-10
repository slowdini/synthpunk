# Synthpunk WezTerm Themes

Generated WezTerm plugin and color scheme files for all 4 Synthpunk variants.

## Plugin Installation (`wezterm.plugin.require`)

Load all four Synthpunk schemes in `wezterm.lua` via WezTerm's built-in plugin manager:

```lua
local wezterm = require("wezterm")
local config = wezterm.config_builder()

local synthpunk = wezterm.plugin.require("https://github.com/slowdini/synthpunk.wezterm")
synthpunk.apply_to_config(config)

return config
```

### Plugin Options

Pass an options table to `apply_to_config(config, opts)`:

```lua
-- Pick a specific variant
synthpunk.apply_to_config(config, { variant = "neon-dark" })

-- Follow system light/dark appearance within a family ("pastel" or "neon")
synthpunk.apply_to_config(config, { sync = true, family = "pastel" })
```

Available variants:

- `pastel-dark` (`Synthpunk Pastel Dark`, default)
- `pastel-light` (`Synthpunk Pastel Light`)
- `neon-dark` (`Synthpunk Neon Dark`)
- `neon-light` (`Synthpunk Neon Light`)

## Manual `.toml` Installation

1. Copy the desired `.toml` file(s) to `~/.config/wezterm/colors/`
2. Set `config.color_scheme` in your `wezterm.lua`:

```lua
local wezterm = require("wezterm")
local config = wezterm.config_builder()

config.color_scheme = "Synthpunk Pastel Dark"

return config
```

Available color schemes:

- `Synthpunk Pastel Dark` (`synthpunk-pastel-dark.toml`)
- `Synthpunk Pastel Light` (`synthpunk-pastel-light.toml`)
- `Synthpunk Neon Dark` (`synthpunk-neon-dark.toml`)
- `Synthpunk Neon Light` (`synthpunk-neon-light.toml`)

## Regenerating

Run `bun run build` from the repo root.
