import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NAV_STORAGE_KEY } from "@/modules/core/utils/navigation";
import { useActiveNav } from "@/modules/hooks/useActiveNav";

const LABELS = ["Garden", "Explore", "Library", "Settings"];

describe("useActiveNav", () => {
  beforeEach(() => {
    window.location.hash = "";
    localStorage.clear();
    Object.defineProperty(window, "scrollTo", {
      configurable: true,
      value: vi.fn(),
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("navigates from an event without an impure state updater", () => {
    const { result } = renderHook(() => useActiveNav(LABELS));

    act(() => result.current[1]("Explore"));

    expect(result.current[0]).toBe("Explore");
    expect(window.location.hash).toBe("#/explore");
    expect(localStorage.getItem(NAV_STORAGE_KEY)).toBe("Explore");
    expect(window.scrollTo).toHaveBeenCalledTimes(1);
  });

  it("ignores repeated navigation to the active route", () => {
    const { result } = renderHook(() => useActiveNav(LABELS));

    act(() => result.current[1]("Garden"));

    expect(result.current[0]).toBe("Garden");
    expect(window.scrollTo).not.toHaveBeenCalled();
  });

  it("syncs a valid hash change", () => {
    const { result } = renderHook(() => useActiveNav(LABELS));

    act(() => {
      window.location.hash = "#/library";
      window.dispatchEvent(new HashChangeEvent("hashchange"));
    });

    expect(result.current[0]).toBe("Library");
    expect(localStorage.getItem(NAV_STORAGE_KEY)).toBe("Library");
  });
});
