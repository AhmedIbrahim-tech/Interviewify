import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useViewMode } from "@/shared/hooks/useViewMode";

let mockSearch = "";

vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(mockSearch),
}));

describe("useViewMode", () => {
  beforeEach(() => {
    mockSearch = "";
    window.localStorage.clear();
    window.history.replaceState(null, "", "/dashboard/questions");
  });

  it("defaults to defaultView for first-time users", () => {
    const { result } = renderHook(() =>
      useViewMode({ storageKey: "interviewify.test.questions.v1", defaultView: "table" }),
    );
    expect(result.current[0]).toBe("table");
  });

  it("treats URL query parameter as primary source of truth and syncs localStorage", () => {
    window.localStorage.setItem("interviewify.test.questions.v1", "table");
    mockSearch = "?q=linq&page=3&view=grid";
    window.history.replaceState(null, "", `/dashboard/questions${mockSearch}`);

    const { result } = renderHook(() =>
      useViewMode({ storageKey: "interviewify.test.questions.v1", defaultView: "table" }),
    );
    expect(result.current[0]).toBe("grid");
    expect(window.localStorage.getItem("interviewify.test.questions.v1")).toBe("grid");
  });

  it("falls back to localStorage and preserves existing query parameters", () => {
    window.localStorage.setItem("interviewify.test.questions.v1", "grid");
    mockSearch = "?q=linq&page=3";
    window.history.replaceState(null, "", `/dashboard/questions${mockSearch}`);

    const { result } = renderHook(() =>
      useViewMode({ storageKey: "interviewify.test.questions.v1" }),
    );
    expect(result.current[0]).toBe("grid");
    expect(window.location.search).toBe("?q=linq&page=3&view=grid");
  });

  it("updates both URL and localStorage on setViewMode while preserving other query params and supports Back/Forward", () => {
    mockSearch = "?categoryId=2&page=2";
    window.history.replaceState(null, "", `/dashboard/questions${mockSearch}`);
    const pushSpy = vi.spyOn(window.history, "pushState");

    const { result, rerender } = renderHook(() =>
      useViewMode({ storageKey: "interviewify.test.questions.v1" }),
    );

    act(() => {
      result.current[1]("grid");
    });

    expect(pushSpy).toHaveBeenCalledWith(null, "", "/dashboard/questions?categoryId=2&page=2&view=grid");
    expect(window.localStorage.getItem("interviewify.test.questions.v1")).toBe("grid");

    // Simulate browser Back to ?categoryId=2&page=2&view=table
    mockSearch = "?categoryId=2&page=2&view=table";
    rerender();
    expect(result.current[0]).toBe("table");
    expect(window.localStorage.getItem("interviewify.test.questions.v1")).toBe("table");
    pushSpy.mockRestore();
  });

  it("ignores invalid URL/localStorage values and handles blocked storage safely", () => {
    mockSearch = "?view=kanban";
    window.localStorage.setItem("interviewify.test.categories.v1", "invalid");
    const { result } = renderHook(() =>
      useViewMode({ storageKey: "interviewify.test.categories.v1" }),
    );
    expect(result.current[0]).toBe("table");

    const spy = vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("SecurityError");
    });
    expect(() =>
      renderHook(() => useViewMode({ storageKey: "interviewify.test.users.v1" })),
    ).not.toThrow();
    spy.mockRestore();
  });
});
