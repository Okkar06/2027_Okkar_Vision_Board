import { describe, expect, it } from "vitest";
import { initialCategories } from "./goals";
import { PROFILES } from "./profiles";

describe("initial goal data", () => {
  it("contains the ten requested categories and thirty goals", () => {
    expect(initialCategories.map(({ title }) => title)).toEqual([
      "Career",
      "Studies",
      "Skills",
      "Money",
      "Health",
      "Personal Growth",
      "Fun Activities",
      "Travel",
      "Relationships",
      "Home & Lifestyle",
    ]);
    expect(
      initialCategories.reduce(
        (total, category) => total + category.goals.length,
        0,
      ),
    ).toBe(30);
  });

  it("starts with only the two career goals complete", () => {
    const completed = initialCategories.flatMap((category) =>
      category.goals.filter((goal) => goal.done),
    );

    expect(completed.map(({ id }) => id)).toEqual([
      "full-time-job",
      "fixed-portfolio",
    ]);
  });
});

describe.each(PROFILES)("$name’s goals", ({ categories, trackers }) => {
  it("has a unique ID for every category and goal", () => {
    const goals = categories.flatMap((category) => category.goals);
    for (const items of [categories, goals]) {
      const ids = items.map(({ id }) => id);
      expect(new Set(ids).size).toBe(ids.length);
    }
    for (const { goalId } of trackers) {
      expect(goals.some(({ id }) => id === goalId)).toBe(true);
    }
  });
});
