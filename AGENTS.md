# AGENTS.md

## Project structure

Synthpunk is a synthwave-inspired color scheme that ships as themes for multiple tools. All theme artifacts are generated from a single palette source.

- `palette/` — source-of-truth color palette data (the only place to edit colors)
- `generator/` — TypeScript theme-generation engine (run via `bun run build`)
- `themes/` — generated artifacts, one subdirectory per target:
  - `vscode/` — VS Code extension package
  - `zed/` — Zed extension package
  - `neovim/` — Neovim colorscheme (Lua)
  - `wezterm/` — WezTerm color scheme files (TOML)
  - `starship/` — Starship prompt config (TOML)
  - `claude/` — Claude Code plugin: the desktop app's look (a mod's hooks module) and CLI `/theme` files. The repository's `.claude-plugin/marketplace.json`, also generated, lists it. Run its own test with `claude plugin test themes/claude`; `bun test` skips it (see `bunfig.toml`)
  - `chatgpt/` — ChatGPT desktop import strings and a generated README with copyable variants
  - `codex/` — TextMate themes for the Codex CLI's `/theme` picker
- `generator/vendor/` — `makeColors` from Claude Code's plugin-authoring skill, copied unchanged; see its README to update it
- `scripts/` — release and review tooling (version bumping, legibility review sheet)
- `tests/` — cross-target tests: version lockstep, and `tests/artifacts/`, which load each generated theme file the way its tool does and check its structure and legibility (the Neovim tests need `nvim`; set `NVIM_BIN` to pick a binary)
- `assets/` — preview images for the README
- `schemas/` — JSON schemas for palette files

## Commands

```sh
bun install          # install dependencies
bun run build        # regenerate all theme artifacts from palette/
bun test             # run all tests
bun run check        # biome lint/format + tsc typecheck
bun run format       # auto-format with biome
bun run legibility   # report palette contrast against palette/legibility.json
bun run legibility:sheet  # write review/legibility.html for visual review
```

## Key rules

- **Never edit `themes/**` directly.** These files are generated. Edit `palette/` and `generator/`, then run `bun run build`. CI enforces that committed artifacts match generator output.
- **Version lockstep.** The version in `package.json`, `themes/vscode/package.json`, `themes/zed/extension.toml`, and `themes/claude/.claude-plugin/plugin.json` must always match. Use `bun scripts/bump-version.ts <version>` to bump all at once. The lockstep is enforced by `tests/lockstep.test.ts`.
- **Legibility.** `palette/legibility.json` sets the minimum WCAG contrast for each kind of text (tiers), which tier each palette color is held to, and which backgrounds must support each tier in every variant. `bun test` fails when a palette breaks these rules or when any generated theme draws text below its tier (including on selection and highlight backgrounds); `bun run legibility` lists palette violations with suggested fixes. Fix violations in `palette/` or in the generator mapping, not with per-target contrast adjustments. When palette colors change, regenerate the review sheet with `bun run legibility:sheet` and get a human review of it before merging.
