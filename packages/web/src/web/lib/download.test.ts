// @vitest-environment jsdom
import { describe, expect, it, vi } from "vitest";
import { downloadJson, downloadText } from "./download";

describe("download helpers", () => {
  it("avvia il download e rinvia la revoca dell'URL", () => {
    vi.useFakeTimers();
    const createUrl = vi.fn(() => "blob:test-url");
    const revokeUrl = vi.fn();
    Object.defineProperty(URL, "createObjectURL", { value: createUrl, configurable: true });
    Object.defineProperty(URL, "revokeObjectURL", { value: revokeUrl, configurable: true });
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});

    downloadText("nota.txt", "ciao", "text/plain;charset=utf-8");
    expect(createUrl).toHaveBeenCalledTimes(1);
    expect(clickSpy).toHaveBeenCalledTimes(1);
    expect(revokeUrl).not.toHaveBeenCalled();

    vi.runAllTimers();
    expect(revokeUrl).toHaveBeenCalledWith("blob:test-url");

    downloadJson("dati.json", { ok: true });
    expect(createUrl).toHaveBeenCalledTimes(2);
    expect(clickSpy).toHaveBeenCalledTimes(2);

    clickSpy.mockRestore();
    vi.useRealTimers();
  });
});
