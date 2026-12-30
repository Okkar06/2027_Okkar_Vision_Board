import { initialCategories } from "../data/goals";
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
): Record<string, GoalProgress> {
  if (!Array.isArray(value.categories)) throw new Error(INVALID_BACKUP);

  const seedDone = new Map(
    initialCategories.flatMap(({ goals }) =>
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
  current: BoardState = createBoard(),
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
        ...readV1Progress(value),
      },
    };
  }
  if (!isBoardState(value)) throw new Error(INVALID_BACKUP);
  return value;
}

export function parseBoard(contents: string, current?: BoardState): BoardState {
  let value: unknown;
  try {
    value = JSON.parse(contents);
  } catch {
    throw new Error(INVALID_BACKUP);
  }
  return readBoard(value, current);
}
