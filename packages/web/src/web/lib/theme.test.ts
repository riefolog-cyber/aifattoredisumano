// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { STORAGE_KEYS } from "./site";
import { applyTheme, initialTheme, readStoredTheme } from "./theme";

afterEach(() => {
  window.localStorage.clear();
  delete document.documentElement.dataset.theme;
  document.querySelector('meta[name="theme-color"]')?.remove();
});

describe("tema", () => {
  it("senza scelta salvata usa la preferenza di sistema (scuro)", () => {
    expect(readStoredTheme()).toBeNull();
    expect(initialTheme()).toBe("dark");
  });

  it("rilegge la scelta salvata e ignora valori non validi", () => {
    window.localStorage.setItem(STORAGE_KEYS.theme, '"light"');
    expect(initialTheme()).toBe("light");
    window.localStorage.setItem(STORAGE_KEYS.theme, '"blu"');
    expect(readStoredTheme()).toBeNull();
    window.localStorage.setItem(STORAGE_KEYS.theme, "{rotto");
    expect(readStoredTheme()).toBeNull();
  });

  it("applica il tema al documento e al colore della barra", () => {
    const meta = document.createElement("meta");
    meta.name = "theme-color";
    document.head.appendChild(meta);

    applyTheme("light");
    expect(document.documentElement.dataset.theme).toBe("light");
    expect(meta.content).toBe("#f6f4ea");

    applyTheme("dark");
    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(meta.content).toBe("#11191d");
  });
});
