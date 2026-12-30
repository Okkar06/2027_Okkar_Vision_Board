import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { initialCategories } from "../data/goals";
import { STORAGE_KEY, useGoals } from "./useGoals";

describe("useGoals", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("toggles completion, adds a completion date, and persists progress", async () => {
    const { result } = renderHook(() => useGoals());

    act(() => result.current.toggleGoal("english"));

    const english = result.current.categories
      .flatMap((category) => category.goals)
      .find((goal) => goal.id === "english");

    expect(english?.done).toBe(true);
    expect(english?.doneDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    await waitFor(() => {
      expect(window.localStorage.getItem(STORAGE_KEY)).toContain(
        '"id":"english","done":true',
      );
    });

    act(() => result.current.toggleGoal("english"));
    expect(
      result.current.categories
        .flatMap((category) => category.goals)
        .find((goal) => goal.id === "english")?.doneDate,
    ).toBeUndefined();
  });

  it("loads saved progress on top of current default goals", () => {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        version: 1,
        categories: [
          {
            id: "career",
            goals: [{ id: "fixed-portfolio", done: false, note: "Refresh it" }],
          },
        ],
      }),
    );

    const { result } = renderHook(() => useGoals());
    const careerGoals = result.current.categories[0]?.goals;

    expect(careerGoals?.[0]?.done).toBe(true);
    expect(careerGoals?.[1]).toMatchObject({
      id: "fixed-portfolio",
      done: false,
      note: "Refresh it",
    });
  });

  it("ignores malformed saved data and rejects invalid imports", () => {
    window.localStorage.setItem(STORAGE_KEY, "{not json");
    const { result } = renderHook(() => useGoals());

    expect(result.current.categories).toEqual(initialCategories);
    expect(() => result.current.importProgress('{"version":2}')).toThrow(
      "This file is not a valid 2027 vision board backup.",
    );
  });

  it("imports valid progress and resets to source defaults", () => {
    const { result } = renderHook(() => useGoals());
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

    act(() => result.current.importProgress(backup));
    const ccna = result.current.categories
      .flatMap((category) => category.goals)
      .find((goal) => goal.id === "ccna");
    expect(ccna).toMatchObject({
      text: "CCNA",
      done: true,
      doneDate: "2027-01-03",
    });

    act(() => result.current.resetProgress());
    expect(result.current.categories).toEqual(initialCategories);
  });
});
