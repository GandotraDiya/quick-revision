export type ThemeName = "dark" | "light";

const KEY = "qr.theme";

export function readTheme(): ThemeName {
  try {
    return window.localStorage.getItem(KEY) === "light" ? "light" : "dark";
  } catch {
    return "dark";
  }
}

export function applyTheme(theme: ThemeName) {
  document.documentElement.dataset.theme = theme;
  try {
    window.localStorage.setItem(KEY, theme);
  } catch {
    // The choice then lasts for this visit only.
  }
}
