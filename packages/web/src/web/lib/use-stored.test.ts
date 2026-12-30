// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import { useStored } from "./use-stored";

(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;

afterEach(() => {
  window.localStorage.clear();
});

describe("useStored", () => {
  it("riprende il valore salvato e persiste gli aggiornamenti", () => {
    window.localStorage.setItem("test-key", JSON.stringify(["a"]));
    let latest: string[] = [];
    let updater: ((next: string[]) => void) | undefined;

    function Probe() {
      const [val, setVal] = useStored<string[]>("test-key", []);
      latest = val;
      updater = setVal;
      return createElement("span", null, val.join(","));
    }

    const container = document.createElement("div");
    const root = createRoot(container);
    act(() => root.render(createElement(Probe)));
    expect(latest).toEqual(["a"]);

    act(() => updater?.(["a", "b"]));
    expect(latest).toEqual(["a", "b"]);
    expect(JSON.parse(window.localStorage.getItem("test-key") ?? "[]")).toEqual(["a", "b"]);
    act(() => root.unmount());
  });

  it("torna al valore iniziale se JSON è corrotto", () => {
    window.localStorage.setItem("broken-key", "{bad");
    let latest = 0;

    function Probe() {
      const [val] = useStored<number>("broken-key", 42);
      latest = val;
      return createElement("span", null, String(val));
    }

    const container = document.createElement("div");
    const root = createRoot(container);
    act(() => root.render(createElement(Probe)));
    expect(latest).toBe(42);
    act(() => root.unmount());
  });
});
