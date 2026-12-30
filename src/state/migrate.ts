import { myatThiri, PROFILES, type Profile } from "../data/profiles";
import {
  BOARD_VERSION,
  createBoard,
  isBoardState,
  isGoalProgress,
  isRecord,
  type BoardState,
  type GoalProgress,
} from "./schema";

export const INVALID_BACKUP =
  "This file is not a valid 2027 vision board backup.";
export const NEWER_BACKUP =
  "This backup comes from a newer version of the board. Refresh the app, then import it again.";

/** Version 1 stored only progress: `{ categories: [{ id, goals: [...] }] }`. */
function readV1Progress(
  value: Record<string, unknown>,
  profile: Profile,
): Record<string, GoalProgress> {
  if (!Array.isArray(value.categories)) throw new Error(INVALID_BACKUP);

  const seedDone = new Map(
    profile.categories.flatMap(({ goals }) =>
      goals.map(({ id, done }) => [id, done] as const),
    ),
  );
  const entries: [string, GoalProgress][] = [];
  for (const category of value.categories as unknown[]) {
    if (
      !isRecord(category) ||
      typeof category.id !== "string" ||
      !Array.isArray(category.goals)
    ) {
      throw new Error(INVALID_BACKUP);
    }
    for (const goal of category.goals as unknown[]) {
      const id = isRecord(goal) ? goal.id : undefined;
      if (typeof id !== "string" || !isGoalProgress(goal)) {
        throw new Error(INVALID_BACKUP);
      }
      const { done, note, doneDate } = goal;
      // Version 1 saved untouched goals too. Skip them so goals.ts still leads.
      if (done === seedDone.get(id) && !note && !doneDate) continue;
      entries.push([
        id,
        {
          done,
          ...(note ? { note } : {}),
          ...(done && doneDate ? { doneDate } : {}),
        },
      ]);
    }
  }
  return Object.fromEntries(entries);
}

/**
 * Turns any supported saved shape into the current one. A version 1 file knows
 * nothing about custom goals, money or reflections, so those stay as they are
 * in `current`.
 */
export function readBoard(
  value: unknown,
  profile: Profile,
  current: BoardState = createBoard(profile.trackers),
): BoardState {
  if (!isRecord(value)) throw new Error(INVALID_BACKUP);
  if (typeof value.version === "number" && value.version > BOARD_VERSION) {
    throw new Error(NEWER_BACKUP);
  }
  if (value.version === 1) {
    const custom = new Set(current.edits.addedGoals.map(({ id }) => id));
    return {
      ...current,
      progress: {
        ...Object.fromEntries(
          Object.entries(current.progress).filter(([id]) => custom.has(id)),
        ),
        ...readV1Progress(value, profile),
      },
    };
  }
  if (!isBoardState(value)) throw new Error(INVALID_BACKUP);
  return value;
}

function parseJson(contents: string): unknown {
  try {
    return JSON.parse(contents);
  } catch {
    throw new Error(INVALID_BACKUP);
  }
}

/** Reads what the browser saved for one person. */
export function parseBoard(contents: string, profile: Profile): BoardState {
  return readBoard(parseJson(contents), profile);
}

/** A backup file is a board plus the ID of the person it belongs to. */
export function writeBackup(board: BoardState, profile: Profile): string {
  return JSON.stringify({ profile: profile.id, ...board }, null, 2);
}

/** Reads a backup file. Refuses one that belongs to somebody else's journal. */
export function readBackup(
  contents: string,
  profile: Profile,
  current: BoardState,
): BoardState {
  const value = parseJson(contents);
  if (!isRecord(value)) throw new Error(INVALID_BACKUP);
  // Backups made before there were two journals all come from the first one.
  const { profile: ownerId = myatThiri.id, ...board } = value;
  if (ownerId !== profile.id) {
    const owner = PROFILES.find(({ id }) => id === ownerId);
    throw new Error(
      owner
        ? `This backup is from ${owner.name}’s journal. Open that journal to import it.`
        : INVALID_BACKUP,
    );
  }
  return readBoard(board, profile, current);
}
