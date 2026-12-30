import { STORAGE_KEYS } from "./site";

export type Theme = "dark" | "light";

function systemTheme(): Theme {
  if (typeof window === "undefined" || !window.matchMedia) return "dark";
  return window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
}

/** Rilegge la scelta salvata; va rivista quando un'altra scheda la cambia. */
export function readStoredTheme(): Theme | null {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEYS.theme) || "null");
    return stored === "light" || stored === "dark" ? stored : null;
  } catch {
    // localStorage non disponibile: si usa la preferenza di sistema
    return null;
  }
}

export function initialTheme(): Theme {
  return readStoredTheme() ?? systemTheme();
}

export function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  document.documentElement.style.colorScheme = theme;
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", theme === "light" ? "#f6f4ea" : "#11191d");
}
