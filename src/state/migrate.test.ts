import { describe, expect, it } from "vitest";
import { myatThiri, okkar } from "../data/profiles";
import { createActions } from "./actions";
import {
  INVALID_BACKUP,
  NEWER_BACKUP,
  readBackup,
  writeBackup,
} from "./migrate";
import { createBoard as create, type BoardState } from "./schema";

const actions = createActions(myatThiri);
const createBoard = () => create(myatThiri.trackers);
const parseBoard = (contents: string, current: BoardState = createBoard()) =>
  readBackup(contents, myatThiri, current);

const v1 = (goals: unknown[]) =>
  JSON.stringify({ version: 1, categories: [{ id: "studies", goals }] });

describe("parseBoard", () => {
  it("round-trips an exported board", () => {
    let board = actions.addCategory(createBoard(), "Music", "🎵", "music");
    board = actions.addGoal(board, "music", "Ukulele", "ukulele");
    board = actions.toggleGoal(board, "ukulele");
    board = actions.moveGoal(board, "ccna", "music", 0);
    board = actions.setReflection(board, "03", "Spring!");
    board = actions.setCurrency(board, "$");
    board = actions.updateTracker(board, "student-loan", { total: 12.5 });
    expect(parseBoard(writeBackup(board, myatThiri))).toEqual(board);
    // Backups from before there were two journals have no owner.
    expect(parseBoard(JSON.stringify(board))).toEqual(board);
  });

  it("migrates version 1 and skips goals that were never touched", () => {
    const board = parseBoard(
      v1([
        { id: "ccna", done: true, doneDate: "2027-02-01", note: "Passed" },
        { id: "nr3-i", done: false },
      ]),
    );
    expect(board).toEqual({
      ...createBoard(),
      progress: {
        ccna: { done: true, doneDate: "2027-02-01", note: "Passed" },
      },
    });
  });

  it("keeps newer data when importing a version 1 backup", () => {
    let current = actions.addGoal(createBoard(), "skills", "Sing", "sing");
    current = actions.toggleGoal(current, "sing");
    current = actions.toggleGoal(current, "english");
    current = actions.setReflection(current, "01", "Hello");
    const board = parseBoard(v1([{ id: "ccna", done: true }]), current);
    expect(Object.keys(board.progress)).toEqual(["sing", "ccna"]);
    expect(board.reflections).toEqual({ "01": "Hello" });
    expect(board.edits).toEqual(current.edits);
  });

  it("refuses files from a newer version", () => {
    expect(() => parseBoard('{"version":3}')).toThrow(NEWER_BACKUP);
  });

  it.each([
    ["not JSON", "oops"],
    ["a list", "[]"],
    ["no version", "{}"],
    ["a broken version 1 goal", v1([{ id: "ccna", done: "yes" }])],
    [
      "an impossible date",
      v1([{ id: "a", done: true, doneDate: "2027-02-31" }]),
    ],
    ["a partial version 2 file", '{"version":2,"progress":{}}'],
    [
      "a negative amount",
      JSON.stringify(
        actions.updateTracker(createBoard(), "student-loan", { total: -1 }),
      ),
    ],
  ])("rejects %s", (_name, contents) => {
    expect(() => parseBoard(contents)).toThrow(INVALID_BACKUP);
  });

  it("keeps each person's backup out of the other journal", () => {
    const empty = create();
    const theirs = writeBackup(createBoard(), myatThiri);
    expect(() => readBackup(theirs, okkar, empty)).toThrow("Myat Thiri");
    expect(() => readBackup(v1([]), okkar, empty)).toThrow("Myat Thiri");
    expect(() => parseBoard(writeBackup(empty, okkar))).toThrow("Okkar");
    expect(readBackup(writeBackup(empty, okkar), okkar, empty)).toEqual(empty);
    expect(() => parseBoard('{"profile":"nobody","version":2}')).toThrow(
      INVALID_BACKUP,
    );
  });
});
