import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { initialCategories } from "../data/goals";
import { myatThiri, okkar } from "../data/profiles";
import { unreadableKey } from "../state/storage";
import { useGoals, type GoalsApi } from "./useGoals";

// Literal keys on purpose: renaming one would lose somebody's saved journal.
const STORAGE_KEY = "vb2027:board";
const LEGACY_KEY = "vb2027:progress";
const UNREADABLE_KEY = "vb2027:board:unreadable";

function goalIn(api: GoalsApi, id: string) {
  return api.categories
    .flatMap((category) => category.goals)
    .find((goal) => goal.id === id);
}

describe("useGoals", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("toggles completion, adds a completion date, and persists progress", () => {
    const { result, unmount } = renderHook(() => useGoals(myatThiri));

    act(() => void result.current.toggleGoal("english"));
    expect(goalIn(result.current, "english")?.done).toBe(true);
    expect(goalIn(result.current, "english")?.doneDate).toMatch(
      /^\d{4}-\d{2}-\d{2}$/,
    );

    unmount();
    const reloaded = renderHook(() => useGoals(myatThiri)).result;
    expect(goalIn(reloaded.current, "english")?.done).toBe(true);

    act(() => void reloaded.current.toggleGoal("english"));
    expect(goalIn(reloaded.current, "english")?.doneDate).toBeUndefined();
  });

  it("reports when a tick finishes a category", () => {
    const { result } = renderHook(() => useGoals(myatThiri));
    let outcome: ReturnType<GoalsApi["toggleGoal"]>;

    act(() => void (outcome = result.current.toggleGoal("english")));
    expect(outcome!).toMatchObject({ categoryComplete: false });
    act(() => void (outcome = result.current.toggleGoal("public-speaking")));
    expect(outcome!).toMatchObject({
      categoryComplete: true,
      category: { id: "skills" },
    });
    act(() => void (outcome = result.current.toggleGoal("public-speaking")));
    expect(outcome!).toMatchObject({ categoryComplete: false });
  });

  it("migrates version 1 progress and leaves the old copy alone", () => {
    const legacy = JSON.stringify({
      version: 1,
      categories: [
        {
          id: "career",
          goals: [{ id: "fixed-portfolio", done: false, note: "Refresh it" }],
        },
      ],
    });
    window.localStorage.setItem(LEGACY_KEY, legacy);

    const { result } = renderHook(() => useGoals(myatThiri));
    const careerGoals = result.current.categories[0]?.goals;
    expect(careerGoals?.[0]?.done).toBe(true);
    expect(careerGoals?.[1]).toMatchObject({
      id: "fixed-portfolio",
      done: false,
      note: "Refresh it",
    });

    act(() => void result.current.resetEverything());
    expect(window.localStorage.getItem(LEGACY_KEY)).toBe(legacy);
    // The reset must stick: version 1 is not migrated a second time.
    const reloaded = renderHook(() => useGoals(myatThiri)).result;
    expect(reloaded.current.categories).toEqual(initialCategories);
  });

  it("copies unreadable saved data aside and rejects invalid imports", () => {
    window.localStorage.setItem(STORAGE_KEY, "{not json");
    const { result } = renderHook(() => useGoals(myatThiri));

    expect(result.current.categories).toEqual(initialCategories);
    expect(window.localStorage.getItem(UNREADABLE_KEY)).toBe("{not json");
    expect(() => result.current.importProgress('{"version":2}')).toThrow(
      "This file is not a valid 2027 vision board backup.",
    );
  });

  it("imports version 1 progress and resets to source defaults", () => {
    const { result } = renderHook(() => useGoals(myatThiri));
    const backup = JSON.stringify({
      version: 1,
      categories: [
        {
          id: "studies",
          goals: [
            {
              id: "ccna",
              done: true,
              doneDate: "2027-01-03",
              text: "Replace the default label",
            },
          ],
        },
      ],
    });

    act(() => void result.current.importProgress(backup));
    expect(goalIn(result.current, "ccna")).toMatchObject({
      text: "CCNA",
      done: true,
      doneDate: "2027-01-03",
    });

    act(() => void result.current.resetProgress());
    expect(result.current.categories).toEqual(initialCategories);
  });

  it("resets progress without touching custom goals, money or reflections", () => {
    const { result } = renderHook(() => useGoals(myatThiri));
    act(() => {
      result.current.addGoal("skills", "Learn to whistle", "whistle");
      result.current.toggleGoal("whistle");
      result.current.setReflection("01", "A slow start");
      result.current.updateTracker("student-loan", { total: 100 });
      result.current.resetProgress();
    });
    expect(goalIn(result.current, "whistle")).toEqual({
      id: "whistle",
      text: "Learn to whistle",
      done: false,
    });
    expect(result.current.board.reflections).toEqual({ "01": "A slow start" });
    expect(result.current.board.trackers[1]?.total).toBe(100);
  });

  it("restores the previous board for undo", () => {
    const { result } = renderHook(() => useGoals(myatThiri));
    act(() => {
      result.current.toggleGoal("crochet");
      const before = result.current.deleteCategory("fun-activities");
      result.current.restore(before);
    });
    expect(goalIn(result.current, "crochet")?.done).toBe(true);
  });

  it("follows changes made in another tab", () => {
    const { result } = renderHook(() => useGoals(myatThiri));
    const other = structuredClone(result.current.board);
    other.reflections["02"] = "From the other tab";
    act(() => {
      window.dispatchEvent(
        new StorageEvent("storage", {
          key: STORAGE_KEY,
          newValue: JSON.stringify(other),
        }),
      );
    });
    expect(result.current.board.reflections["02"]).toBe("From the other tab");
  });

  it("reports unreadable data and never replaces an earlier copy", () => {
    window.localStorage.setItem(UNREADABLE_KEY, "first");
    window.localStorage.setItem(STORAGE_KEY, '{"version":3}');
    const { result } = renderHook(() => useGoals(myatThiri));
    expect(result.current.unreadable).toBe('{"version":3}');
    expect(window.localStorage.getItem(UNREADABLE_KEY)).toBe("first");
    const keys = Array.from({ length: window.localStorage.length }, (_, i) =>
      window.localStorage.key(i),
    );
    expect(keys.filter((key) => key?.startsWith(UNREADABLE_KEY))).toHaveLength(
      2,
    );
    act(() => result.current.dismissUnreadable());
    expect(result.current.unreadable).toBeNull();
  });

  it("catches up with storage when the page comes back", () => {
    const { result } = renderHook(() => useGoals(myatThiri));
    const other = structuredClone(result.current.board);
    other.reflections["05"] = "Missed while away";
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(other));
    act(() => void window.dispatchEvent(new Event("pageshow")));
    expect(result.current.board.reflections["05"]).toBe("Missed while away");
  });

  it("says so when a change can't be saved", () => {
    const { result } = renderHook(() => useGoals(myatThiri));
    const setItem = vi
      .spyOn(Object.getPrototypeOf(window.localStorage) as Storage, "setItem")
      .mockImplementation(() => {
        throw new Error("full");
      });
    act(() => void result.current.toggleGoal("english"));
    expect(result.current.saveFailed).toBe(true);
    setItem.mockRestore();
  });

  it("saves the two journals apart", () => {
    const hers = renderHook(() => useGoals(myatThiri)).result;
    const his = renderHook(() => useGoals(okkar)).result;
    act(() => {
      hers.current.toggleGoal("english");
      his.current.addCategory("Music", "🎵", "music");
    });
    const saved = window.localStorage.getItem(STORAGE_KEY);
    act(() => void his.current.resetEverything());
    expect(window.localStorage.getItem(STORAGE_KEY)).toBe(saved);
    expect(goalIn(hers.current, "english")?.done).toBe(true);
    expect(hers.current.categories).toHaveLength(initialCategories.length);
    expect(unreadableKey(okkar)).not.toBe(unreadableKey(myatThiri));
  });
});
