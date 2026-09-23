import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NAV_STORAGE_KEY } from "@/modules/core/utils/navigation";
import { useActiveNav } from "@/modules/hooks/useActiveNav";

const LABELS = ["Bloom Space", "Courses", "Library", "Settings"];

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

    act(() => result.current[1]("Courses"));

    expect(result.current[0]).toBe("Courses");
    expect(window.location.hash).toBe("#/courses");
    expect(localStorage.getItem(NAV_STORAGE_KEY)).toBe("Courses");
    expect(window.scrollTo).toHaveBeenCalledTimes(1);
  });

  it("ignores repeated navigation to the active route", () => {
    const { result } = renderHook(() => useActiveNav(LABELS));

    act(() => result.current[1]("Bloom Space"));

    expect(result.current[0]).toBe("Bloom Space");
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
