// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import {
  chapterFromHash,
  chapterHash,
  chapterKey,
  isSectionVisible,
  normalizeCompleted,
  tabFromHash,
} from "./site";

describe("capitoli e URL diretti", () => {
  it("scrive e rilegge l'hash del capitolo con indici a base 1", () => {
    expect(chapterHash(0, 2)).toBe("#/documenti/1/3");
    expect(chapterHash(1, 5)).toBe("#/documenti/2/6");
  });

  it("ignora hash non pertinenti ai capitoli", () => {
    for (const hash of ["#/documenti", "#/documenti/1", "#/documenti/a/b", "#/glossario"]) {
      window.location.hash = hash;
      expect(chapterFromHash()).toBeNull();
    }
  });
});

describe("schede e hash", () => {
  it("riconosce la scheda anche con sottopercorso", () => {
    window.location.hash = "#/documenti/1/2";
    expect(tabFromHash()).toBe("Documenti");
    window.location.hash = "#/dibattito";
    expect(tabFromHash()).toBe("Dibattito");
  });

  it("restituisce null per un hash sconosciuto", () => {
    window.location.hash = "#/inesistente";
    expect(tabFromHash()).toBeNull();
  });
});

describe("normalizeCompleted", () => {
  it("converte gli indici numerici delle versioni precedenti", () => {
    expect(normalizeCompleted([0, "1:2", 3])).toEqual(["1:0", "1:2", "1:3"]);
  });

  it("scarta chiavi malformate e duplicati", () => {
    expect(normalizeCompleted(["1:0", "1:0", "x", "1:2:3", ""] as string[])).toEqual(["1:0"]);
  });
});

describe("sezioni visibili", () => {
  it("nasconde solo il glossario duplicato in coda alla Guida didattica", () => {
    expect(isSectionVisible(0, 5)).toBe(false);
    expect(isSectionVisible(0, 4)).toBe(true);
    expect(chapterKey(1, 4)).toBe("1:4");
  });
});
