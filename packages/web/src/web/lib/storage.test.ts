// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { readRaw, writeRaw } from "./storage";

const realStorage = window.localStorage;

afterEach(() => {
  Object.defineProperty(window, "localStorage", { value: realStorage, configurable: true });
  realStorage.clear();
});

describe("storage difensivo", () => {
  it("scrive e rilegge un valore", () => {
    expect(writeRaw("prova", "valore")).toBe(true);
    expect(readRaw("prova")).toBe("valore");
  });

  it("restituisce null per una chiave assente", () => {
    expect(readRaw("mai-salvata")).toBeNull();
  });

  it("non lancia quando lo storage è bloccato", () => {
    const blocked = {
      getItem: () => {
        throw new Error("SecurityError");
      },
      setItem: () => {
        throw new Error("QuotaExceededError");
      },
    };
    Object.defineProperty(window, "localStorage", { value: blocked, configurable: true });
    expect(readRaw("chiave")).toBeNull();
    expect(writeRaw("chiave", "valore")).toBe(false);
  });
});
