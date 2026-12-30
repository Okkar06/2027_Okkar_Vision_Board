import { parseBoard } from "./migrate";
import { createBoard, type BoardState } from "./schema";

export const STORAGE_KEY = "vb2027:board";
/** Where version 1 kept its progress. Read once to migrate, never written. */
export const LEGACY_KEY = "vb2027:progress";
/** Saved data that could not be read is copied here instead of being lost. */
export const UNREADABLE_KEY = "vb2027:board:unreadable";

/** Copies data this version can't use. An earlier copy is never replaced. */
export function setAside(contents: string) {
  const existing = window.localStorage.getItem(UNREADABLE_KEY);
  if (existing === contents) return;
  window.localStorage.setItem(
    existing === null ? UNREADABLE_KEY : `${UNREADABLE_KEY}:${Date.now()}`,
    contents,
  );
}

/** `unreadable` holds saved data that could not be used, so the UI can say so. */
export function loadBoard(): { board: BoardState; unreadable: string | null } {
  let unreadable: string | null = null;
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored !== null) {
      try {
        return { board: parseBoard(stored), unreadable };
      } catch {
        unreadable = stored;
        setAside(stored);
      }
    }
    const legacy = window.localStorage.getItem(LEGACY_KEY);
    if (legacy !== null) return { board: parseBoard(legacy), unreadable };
  } catch {
    // Storage is blocked or the old data is damaged: start from goals.ts.
  }
  return { board: createBoard(), unreadable };
}

export function saveBoard(board: BoardState): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(board));
    return true;
  } catch {
    return false;
  }
}
