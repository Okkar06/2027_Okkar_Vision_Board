import type { Profile } from "../data/profiles";
import { parseBoard } from "./migrate";
import { createBoard, type BoardState } from "./schema";

/** Saved data that could not be read is copied here instead of being lost. */
export const unreadableKey = ({ storageKey }: Profile) =>
  `${storageKey}:unreadable`;

/** Copies data this version can't use. An earlier copy is never replaced. */
export function setAside(profile: Profile, contents: string) {
  const key = unreadableKey(profile);
  const existing = window.localStorage.getItem(key);
  if (existing === contents) return;
  window.localStorage.setItem(
    existing === null ? key : `${key}:${Date.now()}`,
    contents,
  );
}

/** `unreadable` holds saved data that could not be used, so the UI can say so. */
export function loadBoard(profile: Profile): {
  board: BoardState;
  unreadable: string | null;
} {
  let unreadable: string | null = null;
  try {
    const stored = window.localStorage.getItem(profile.storageKey);
    if (stored !== null) {
      try {
        return { board: parseBoard(stored, profile), unreadable };
      } catch {
        unreadable = stored;
        setAside(profile, stored);
      }
    }
    const legacy = profile.legacyKey
      ? window.localStorage.getItem(profile.legacyKey)
      : null;
    if (legacy !== null)
      return { board: parseBoard(legacy, profile), unreadable };
  } catch {
    // Storage is blocked or the old data is damaged: start from the defaults.
  }
  return { board: createBoard(profile.trackers), unreadable };
}

export function saveBoard(profile: Profile, board: BoardState): boolean {
  try {
    window.localStorage.setItem(profile.storageKey, JSON.stringify(board));
    return true;
  } catch {
    return false;
  }
}
