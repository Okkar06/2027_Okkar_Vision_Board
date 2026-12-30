import { parseBoard } from "./migrate";
import { createBoard, type BoardState } from "./schema";

export const STORAGE_KEY = "vb2027:board";
/** Where version 1 kept its progress. Read once to migrate, never written. */
export const LEGACY_KEY = "vb2027:progress";
/** Saved data that could not be read is copied here instead of being lost. */
export const UNREADABLE_KEY = "vb2027:board:unreadable";

export function loadBoard(): BoardState {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored !== null) {
      try {
        return parseBoard(stored);
      } catch {
        window.localStorage.setItem(UNREADABLE_KEY, stored);
      }
    }
    const legacy = window.localStorage.getItem(LEGACY_KEY);
    if (legacy !== null) return parseBoard(legacy);
  } catch {
    // Storage is blocked or the old data is damaged: start from goals.ts.
  }
  return createBoard();
}

export function saveBoard(board: BoardState): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(board));
    return true;
  } catch {
    return false;
  }
}
