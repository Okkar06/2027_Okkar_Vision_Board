import type { Profile } from "../data/profiles";
import { today } from "../lib/dates";
import { resolveBoard } from "./resolve";
import {
  createBoard,
  type BoardEdits,
  type BoardState,
  type GoalProgress,
  type Tracker,
  type TrackerKind,
} from "./schema";

function newId(prefix: string): string {
  const random = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now().toString(36)}-${random}`;
}

function edit(board: BoardState, changes: Partial<BoardEdits>): BoardState {
  return { ...board, edits: { ...board.edits, ...changes } };
}

function omit<T>(record: Record<string, T>, ids: string[]): Record<string, T> {
  return Object.fromEntries(
    Object.entries(record).filter(([id]) => !ids.includes(id)),
  );
}

/**
 * Pure state changes for one person's journal. Each takes the board and returns
 * a new one, or the same object when nothing changed.
 */
export function createActions(profile: Profile) {
  const seedGoals = new Map(
    profile.categories.flatMap((category) =>
      category.goals.map((goal) => [goal.id, goal] as const),
    ),
  );

  function findGoal(board: BoardState, goalId: string) {
    for (const category of resolveBoard(board, profile.categories)) {
      const goal = category.goals.find(({ id }) => id === goalId);
      if (goal) return { goal, category };
    }
    return undefined;
  }

  /** Saves progress for one goal, or drops the entry if it matches the seed. */
  function setProgress(
    board: BoardState,
    goalId: string,
    changes: Partial<GoalProgress>,
  ): BoardState {
    const found = findGoal(board, goalId);
    if (!found) return board;
    const { done, note, doneDate } = { ...found.goal, ...changes };
    const seed = seedGoals.get(goalId);
    const next: GoalProgress = {
      done,
      ...(note || seed?.note ? { note: note ?? "" } : {}),
      ...(done && doneDate ? { doneDate } : {}),
    };
    const isDefault =
      next.done === (seed?.done ?? false) &&
      next.note === seed?.note &&
      next.doneDate === seed?.doneDate;
    return {
      ...board,
      progress: {
        ...omit(board.progress, [goalId]),
        ...(isDefault ? {} : { [goalId]: next }),
      },
    };
  }

  function toggleGoal(board: BoardState, goalId: string): BoardState {
    const found = findGoal(board, goalId);
    if (!found) return board;
    const done = !found.goal.done;
    return setProgress(board, goalId, {
      done,
      doneDate: done ? today() : undefined,
    });
  }

  function updateNote(
    board: BoardState,
    goalId: string,
    note: string,
  ): BoardState {
    return setProgress(board, goalId, { note });
  }

  function setDoneDate(
    board: BoardState,
    goalId: string,
    doneDate: string,
  ): BoardState {
    return setProgress(board, goalId, { doneDate: doneDate || undefined });
  }

  function addGoal(
    board: BoardState,
    categoryId: string,
    text: string,
    id = newId("goal"),
  ): BoardState {
    const label = text.trim();
    if (!label) return board;
    return edit(board, {
      addedGoals: [...board.edits.addedGoals, { id, text: label, categoryId }],
    });
  }

  function renameGoal(
    board: BoardState,
    goalId: string,
    text: string,
  ): BoardState {
    const label = text.trim();
    const found = findGoal(board, goalId);
    if (!label || !found || found.goal.text === label) return board;
    const { addedGoals, goals } = board.edits;
    if (!seedGoals.has(goalId)) {
      return edit(board, {
        addedGoals: addedGoals.map((goal) =>
          goal.id === goalId ? { ...goal, text: label } : goal,
        ),
      });
    }
    return edit(board, {
      goals: {
        ...omit(goals, [goalId]),
        ...(seedGoals.get(goalId)?.text === label
          ? {}
          : { [goalId]: { text: label } }),
      },
    });
  }

  function removeGoals(board: BoardState, ids: string[]): BoardState {
    const { edits } = board;
    return {
      ...board,
      progress: omit(board.progress, ids),
      trackers: board.trackers.map((tracker) =>
        tracker.goalId && ids.includes(tracker.goalId)
          ? { ...tracker, goalId: undefined }
          : tracker,
      ),
      edits: {
        ...edits,
        goals: omit(edits.goals, ids),
        goalHome: omit(edits.goalHome, ids),
        addedGoals: edits.addedGoals.filter(({ id }) => !ids.includes(id)),
        deletedGoals: [
          ...edits.deletedGoals,
          ...ids.filter((id) => seedGoals.has(id)),
        ],
      },
    };
  }

  function deleteGoal(board: BoardState, goalId: string): BoardState {
    return findGoal(board, goalId) ? removeGoals(board, [goalId]) : board;
  }

  /** Moves a goal to a position, in its own category or another one. */
  function moveGoal(
    board: BoardState,
    goalId: string,
    toCategoryId: string,
    toIndex: number,
  ): BoardState {
    const categories = resolveBoard(board, profile.categories);
    const from = categories.find(({ goals }) =>
      goals.some(({ id }) => id === goalId),
    );
    const to = categories.find(({ id }) => id === toCategoryId);
    if (!from || !to) return board;

    const order = to.goals.map(({ id }) => id).filter((id) => id !== goalId);
    const index = Math.max(0, Math.min(order.length, toIndex));
    if (from === to && from.goals[index]?.id === goalId) return board;
    order.splice(index, 0, goalId);

    return edit(board, {
      goalHome:
        from === to
          ? board.edits.goalHome
          : { ...board.edits.goalHome, [goalId]: toCategoryId },
      goalOrder: { ...board.edits.goalOrder, [toCategoryId]: order },
    });
  }

  function addCategory(
    board: BoardState,
    title: string,
    emoji: string,
    id = newId("category"),
  ): BoardState {
    const label = title.trim();
    if (!label) return board;
    return edit(board, {
      addedCategories: [
        ...board.edits.addedCategories,
        { id, title: label, emoji: emoji.trim() || "🌸" },
      ],
    });
  }

  function editCategory(
    board: BoardState,
    categoryId: string,
    changes: { title?: string; emoji?: string },
  ): BoardState {
    const category = resolveBoard(board, profile.categories).find(
      ({ id }) => id === categoryId,
    );
    if (!category) return board;
    const title = changes.title?.trim() || category.title;
    const emoji = changes.emoji?.trim() || category.emoji;
    if (title === category.title && emoji === category.emoji) return board;

    const seed = profile.categories.find(({ id }) => id === categoryId);
    if (!seed) {
      return edit(board, {
        addedCategories: board.edits.addedCategories.map((item) =>
          item.id === categoryId ? { ...item, title, emoji } : item,
        ),
      });
    }
    const override = {
      ...(title === seed.title ? {} : { title }),
      ...(emoji === seed.emoji ? {} : { emoji }),
    };
    return edit(board, {
      categories: {
        ...omit(board.edits.categories, [categoryId]),
        ...(Object.keys(override).length ? { [categoryId]: override } : {}),
      },
    });
  }

  function deleteCategory(board: BoardState, categoryId: string): BoardState {
    const category = resolveBoard(board, profile.categories).find(
      ({ id }) => id === categoryId,
    );
    if (!category) return board;
    const next = removeGoals(
      board,
      category.goals.map(({ id }) => id),
    );
    const { edits } = next;
    return edit(next, {
      categories: omit(edits.categories, [categoryId]),
      goalOrder: omit(edits.goalOrder, [categoryId]),
      addedCategories: edits.addedCategories.filter(
        ({ id }) => id !== categoryId,
      ),
      deletedCategories: profile.categories.some(({ id }) => id === categoryId)
        ? [...edits.deletedCategories, categoryId]
        : edits.deletedCategories,
    });
  }

  function moveCategory(
    board: BoardState,
    categoryId: string,
    offset: number,
  ): BoardState {
    const order = resolveBoard(board, profile.categories).map(({ id }) => id);
    const from = order.indexOf(categoryId);
    const to = from + offset;
    if (from < 0 || to < 0 || to >= order.length) return board;
    order.splice(from, 1);
    order.splice(to, 0, categoryId);
    return edit(board, { categoryOrder: order });
  }

  function setCurrency(board: BoardState, currency: string): BoardState {
    return { ...board, currency };
  }

  function addTracker(board: BoardState, kind: TrackerKind): BoardState {
    const tracker: Tracker = {
      id: newId("tracker"),
      kind,
      title: kind === "savings" ? "New savings pot" : "New loan",
      total: null,
      current: null,
      fraction: 1,
    };
    return { ...board, trackers: [...board.trackers, tracker] };
  }

  function updateTracker(
    board: BoardState,
    trackerId: string,
    changes: Partial<Omit<Tracker, "id" | "kind">>,
  ): BoardState {
    return {
      ...board,
      trackers: board.trackers.map((tracker) =>
        tracker.id === trackerId ? { ...tracker, ...changes } : tracker,
      ),
    };
  }

  function deleteTracker(board: BoardState, trackerId: string): BoardState {
    return {
      ...board,
      trackers: board.trackers.filter(({ id }) => id !== trackerId),
    };
  }

  function setReflection(
    board: BoardState,
    month: string,
    text: string,
  ): BoardState {
    return {
      ...board,
      reflections: {
        ...omit(board.reflections, [month]),
        ...(text ? { [month]: text } : {}),
      },
    };
  }

  /** Clears ticks, dates and notes. Custom goals, money and reflections stay. */
  function resetProgress(board: BoardState): BoardState {
    return { ...board, progress: {} };
  }

  function resetEverything(): BoardState {
    return createBoard(profile.trackers);
  }

  return {
    toggleGoal,
    updateNote,
    setDoneDate,
    addGoal,
    renameGoal,
    deleteGoal,
    moveGoal,
    addCategory,
    editCategory,
    deleteCategory,
    moveCategory,
    setCurrency,
    addTracker,
    updateTracker,
    deleteTracker,
    setReflection,
    resetProgress,
    resetEverything,
  };
}

/** How far a tracker is towards its goal, or null until amounts are filled in. */
export function trackerProgress(tracker: Tracker) {
  const { total, current, fraction } = tracker;
  if (total === null || total <= 0 || current === null) return null;
  const goalAmount = total * fraction;
  return {
    /** Share of the total, from 0 to 1. */
    share: Math.min(1, current / total),
    /** Percent of the goal, from 0 to 100. */
    percent: Math.min(100, Math.floor((current * 100) / goalAmount + 1e-9)),
    remaining: Math.max(0, goalAmount - current),
    reached: current >= goalAmount,
  };
}
