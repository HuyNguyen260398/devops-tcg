import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { TIME_KEY, useTimeOfDay } from "./useTimeOfDay";

const start = () => renderHook(() => useTimeOfDay()).result;

describe("the time of day", () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => vi.restoreAllMocks());

  it("is day on the first visit", () => {
    expect(start().current.time).toBe("day");
  });

  it("goes day, dusk, night and round again, and is kept", () => {
    const result = start();
    for (const time of ["dusk", "night", "day", "dusk"]) {
      act(() => result.current.next());
      expect(result.current.time).toBe(time);
      expect(localStorage.getItem(TIME_KEY)).toBe(time);
    }
    expect(TIME_KEY).toBe("devops-city-time");
    expect(start().current.time).toBe("dusk");
  });

  it("reads anything else it finds as day", () => {
    localStorage.setItem(TIME_KEY, "teatime");
    expect(start().current.time).toBe("day");
  });

  it("works where nothing can be stored", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("no storage");
    });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("no storage");
    });
    const result = start();
    act(() => result.current.next());
    expect(result.current.time).toBe("dusk");
  });
});
