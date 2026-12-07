-- Synthpunk WezTerm plugin — generated; do not edit

local wezterm = require("wezterm")

local M = {}

local display_names = {
  ["pastel-dark"] = "Synthpunk Pastel Dark",
  ["pastel-light"] = "Synthpunk Pastel Light",
  ["neon-dark"] = "Synthpunk Neon Dark",
  ["neon-light"] = "Synthpunk Neon Light",
}

local family_variants = {
  pastel = { dark = "pastel-dark", light = "pastel-light" },
  neon = { dark = "neon-dark", light = "neon-light" },
}

M.schemes = {
  ["pastel-dark"] = {
    foreground = "#F0E0F0",
    background = "#1E1028",
    cursor_bg = "#C49BFF",
    cursor_fg = "#1E1028",
    cursor_border = "#C49BFF",
    selection_fg = "#F0E0F0",
    selection_bg = "rgba(94, 212, 224, 0.3)",
    scrollbar_thumb = "#C8B0D8",
    split = "#3A2850",
    compose_cursor = "#FF9BB6",
    tab_bar = {
      background = "#160A20",
      active_tab = {
        bg_color = "#1E1028",
        fg_color = "#F0E0F0",
      },
      inactive_tab = {
        bg_color = "#160A20",
        fg_color = "#C8B0D8",
      },
      new_tab = {
        bg_color = "#160A20",
        fg_color = "#C8B0D8",
      },
    },
    ansi = {
      "#0D0612",
      "#FF5470",
      "#7FD7B5",
      "#FFE4B5",
      "#8BA4FF",
      "#FF7DB0",
      "#5ED4E0",
      "#C8B0D8",
    },
    brights = {
      "#A090B8",
      "#FF768D",
      "#99DFC4",
      "#FFE9C4",
      "#A2B6FF",
      "#FF97C0",
      "#7EDDE6",
      "#F0E0F0",
    },
  },
  ["pastel-light"] = {
    foreground = "#2E1A24",
    background = "#FFF8F5",
    cursor_bg = "#8A51C8",
    cursor_fg = "#FFF8F5",
    cursor_border = "#8A51C8",
    selection_fg = "#2E1A24",
    selection_bg = "rgba(3, 128, 142, 0.3)",
    scrollbar_thumb = "#614755",
    split = "#E4CCD8",
    compose_cursor = "#BB4970",
    tab_bar = {
      background = "#FFF0EB",
      active_tab = {
        bg_color = "#FFF8F5",
        fg_color = "#2E1A24",
      },
      inactive_tab = {
        bg_color = "#FFF0EB",
        fg_color = "#614755",
      },
      new_tab = {
        bg_color = "#FFF0EB",
        fg_color = "#614755",
      },
    },
    ansi = {
      "#2E1A24",
      "#DB1836",
      "#037E55",
      "#8F6C02",
      "#4556D2",
      "#BB218A",
      "#03808E",
      "#614755",
    },
    brights = {
      "#614755",
      "#AF132B",
      "#026544",
      "#725602",
      "#2B3CB4",
      "#961A6E",
      "#026672",
      "#2E1A24",
    },
  },
  ["neon-dark"] = {
    foreground = "#E8E0F0",
    background = "#0F0620",
    cursor_bg = "#D040FF",
    cursor_fg = "#0F0620",
    cursor_border = "#D040FF",
    selection_fg = "#E8E0F0",
    selection_bg = "rgba(0, 232, 240, 0.3)",
    scrollbar_thumb = "#B8A8D0",
    split = "#251540",
    compose_cursor = "#FF5CA8",
    tab_bar = {
      background = "#0A0418",
      active_tab = {
        bg_color = "#0F0620",
        fg_color = "#E8E0F0",
      },
      inactive_tab = {
        bg_color = "#0A0418",
        fg_color = "#B8A8D0",
      },
      new_tab = {
        bg_color = "#0A0418",
        fg_color = "#B8A8D0",
      },
    },
    ansi = {
      "#060210",
      "#FF3A50",
      "#40FF80",
      "#FFE040",
      "#A060FF",
      "#FF2A8A",
      "#00E8F0",
      "#B8A8D0",
    },
    brights = {
      "#8878A0",
      "#FF6173",
      "#66FF99",
      "#FFE666",
      "#B380FF",
      "#FF55A1",
      "#27F8FF",
      "#E8E0F0",
    },
  },
  ["neon-light"] = {
    foreground = "#2A1A30",
    background = "#FAF6FA",
    cursor_bg = "#B050D0",
    cursor_fg = "#FAF6FA",
    cursor_border = "#B050D0",
    selection_fg = "#2A1A30",
    selection_bg = "rgba(0, 134, 140, 0.3)",
    scrollbar_thumb = "#63536F",
    split = "#E8D8F0",
    compose_cursor = "#BA57A7",
    tab_bar = {
      background = "#F5F0F5",
      active_tab = {
        bg_color = "#FAF6FA",
        fg_color = "#2A1A30",
      },
      inactive_tab = {
        bg_color = "#F5F0F5",
        fg_color = "#63536F",
      },
      new_tab = {
        bg_color = "#F5F0F5",
        fg_color = "#63536F",
      },
    },
    ansi = {
      "#2A1A30",
      "#E04058",
      "#01844F",
      "#907206",
      "#8050C8",
      "#D04080",
      "#00868C",
      "#63536F",
    },
    brights = {
      "#63536F",
      "#C62039",
      "#016A3F",
      "#735B05",
      "#6436AA",
      "#AF2B65",
      "#006B70",
      "#2A1A30",
    },
  },
}

function M.apply_to_config(config, opts)
  opts = opts or {}
  config.color_schemes = config.color_schemes or {}
  for variant, scheme in pairs(M.schemes) do
    config.color_schemes[display_names[variant]] = scheme
  end

  local selected = opts.variant
  if opts.sync then
    local appearance = wezterm.gui and wezterm.gui.get_appearance() or "Dark"
    local is_dark = appearance:find("Dark") ~= nil
    local pair = opts.sync_variants or family_variants[opts.family or "pastel"] or family_variants.pastel
    selected = is_dark and pair.dark or pair.light
  end
  if not selected or not display_names[selected] then
    selected = "pastel-dark"
  end

  config.color_scheme = display_names[selected]
end

return M
