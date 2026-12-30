import { describe, expect, it } from "vitest";
import { initialCategories, type Category } from "../data/goals";
import { myatThiri } from "../data/profiles";
import { createActions, trackerProgress } from "./actions";
import { resolveBoard as resolve } from "./resolve";
import { createBoard as create, type BoardState, type Tracker } from "./schema";

const actions = createActions(myatThiri);
const createBoard = () => create(myatThiri.trackers);
const resolveBoard = (
  board: BoardState,
  seed: Category[] = initialCategories,
) => resolve(board, seed);

const goalIds = (board: BoardState, categoryId: string) =>
  resolveBoard(board)
    .find(({ id }) => id === categoryId)
    ?.goals.map(({ id }) => id);
const categoryIds = (board: BoardState) =>
  resolveBoard(board).map(({ id }) => id);

describe("goal edits", () => {
  it("adds, renames and deletes a custom goal", () => {
    let board = actions.addGoal(createBoard(), "skills", "  Sing ", "sing");
    expect(resolveBoard(board)[2]?.goals.at(-1)).toEqual({
      id: "sing",
      text: "Sing",
      done: false,
    });
    board = actions.renameGoal(board, "sing", "Sing louder");
    expect(resolveBoard(board)[2]?.goals.at(-1)?.text).toBe("Sing louder");
    board = actions.deleteGoal(board, "sing");
    expect(board).toEqual(createBoard());
  });

  it("ignores blank names", () => {
    const board = createBoard();
    expect(actions.addGoal(board, "skills", "  ")).toBe(board);
    expect(actions.renameGoal(board, "ccna", " ")).toBe(board);
    expect(actions.addCategory(board, "", "🌸")).toBe(board);
  });

  it("forgets a rename that matches goals.ts again", () => {
    const board = actions.renameGoal(createBoard(), "ccna", "CCNP");
    expect(board.edits.goals).toEqual({ ccna: { text: "CCNP" } });
    expect(actions.renameGoal(board, "ccna", "CCNA")).toEqual(createBoard());
  });

  it("hides a deleted default goal and unlinks its tracker", () => {
    const board = actions.deleteGoal(createBoard(), "student-loan");
    expect(goalIds(board, "money")).toEqual([
      "save-for-university",
      "financial-freedom",
    ]);
    expect(board.trackers[1]?.goalId).toBeUndefined();
  });

  it("reorders within a category and moves between categories", () => {
    let board = actions.moveGoal(createBoard(), "ccna", "studies", 0);
    expect(goalIds(board, "studies")).toEqual(["ccna", "nr3-i", "nr3-ii"]);
    board = actions.moveGoal(board, "ccna", "skills", 1);
    expect(goalIds(board, "studies")).toEqual(["nr3-i", "nr3-ii"]);
    expect(goalIds(board, "skills")).toEqual([
      "english",
      "ccna",
      "public-speaking",
    ]);
    expect(actions.moveGoal(board, "ccna", "skills", 1)).toBe(board);
  });

  it("only stores progress that differs from goals.ts", () => {
    let board = actions.toggleGoal(createBoard(), "english");
    expect(Object.keys(board.progress)).toEqual(["english"]);
    board = actions.toggleGoal(board, "english");
    expect(board.progress).toEqual({});
  });

  it("keeps the note when a goal is unticked", () => {
    let board = actions.toggleGoal(createBoard(), "english");
    board = actions.updateNote(board, "english", "Daily");
    board = actions.toggleGoal(board, "english");
    expect(board.progress).toEqual({ english: { done: false, note: "Daily" } });
  });
});

describe("category edits", () => {
  it("adds, edits, reorders and deletes categories", () => {
    let board = actions.addCategory(createBoard(), "Music", "🎵", "music");
    expect(categoryIds(board).at(-1)).toBe("music");
    board = actions.editCategory(board, "music", { title: "Songs" });
    board = actions.moveCategory(board, "music", -1);
    expect(categoryIds(board).at(-2)).toBe("music");
    expect(resolveBoard(board).at(-2)?.title).toBe("Songs");
    board = actions.addGoal(board, "music", "Ukulele", "ukulele");
    board = actions.deleteCategory(board, "music");
    expect(categoryIds(board)).not.toContain("music");
    expect(board.edits.addedGoals).toEqual([]);
  });

  it("stops at the ends of the list", () => {
    const board = createBoard();
    expect(actions.moveCategory(board, "career", -1)).toBe(board);
    expect(actions.moveCategory(board, "home-lifestyle", 1)).toBe(board);
  });

  it("keeps a goal that was moved out before its category was deleted", () => {
    let board = actions.moveGoal(createBoard(), "ccna", "career", 0);
    board = actions.deleteCategory(board, "studies");
    expect(goalIds(board, "career")?.[0]).toBe("ccna");
  });
});

describe("changes to goals.ts", () => {
  const seed = structuredClone(initialCategories);
  seed[2]!.goals.push({ id: "new-seed", text: "Brand new", done: false });
  seed[2]!.goals[0]!.text = "English, reworded";

  it("shows new and reworded defaults alongside saved edits", () => {
    let board = actions.moveGoal(createBoard(), "public-speaking", "skills", 0);
    board = actions.renameGoal(board, "public-speaking", "Give a talk");
    expect(resolveBoard(board, seed)[2]?.goals.map(({ text }) => text)).toEqual(
      ["Give a talk", "English, reworded", "Brand new"],
    );
  });

  it("never loses a custom goal when its category is removed", () => {
    const board = actions.addGoal(createBoard(), "skills", "Sing", "sing");
    const without = seed.filter(({ id }) => id !== "skills");
    expect(resolveBoard(board, without)[0]?.goals.at(-1)?.id).toBe("sing");
  });
});

describe("trackerProgress", () => {
  const loan: Tracker = {
    id: "loan",
    kind: "loan",
    title: "Loan",
    total: 1000,
    current: 250,
    fraction: 0.5,
  };

  it("measures against the chosen fraction", () => {
    expect(trackerProgress(loan)).toEqual({
      share: 0.25,
      percent: 50,
      remaining: 250,
      reached: false,
    });
    expect(trackerProgress({ ...loan, current: 500 })?.reached).toBe(true);
    expect(trackerProgress({ ...loan, current: 499.9 })?.percent).toBe(99);
  });

  it.each([29, 57, 58])("shows %i of 100 without rounding down", (current) => {
    const tracker = { ...loan, total: 100, current, fraction: 1 };
    expect(trackerProgress(tracker)?.percent).toBe(current);
  });

  it("has nothing to show until amounts are entered", () => {
    expect(trackerProgress({ ...loan, total: null })).toBeNull();
    expect(trackerProgress({ ...loan, total: 0 })).toBeNull();
    expect(createBoard().trackers.every(({ total }) => total === null)).toBe(
      true,
    );
  });
});
