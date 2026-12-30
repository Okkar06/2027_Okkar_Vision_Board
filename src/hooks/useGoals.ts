import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as actions from "../state/actions";
import { parseBoard } from "../state/migrate";
import { isComplete, resolveBoard } from "../state/resolve";
import type { BoardState } from "../state/schema";
import { loadBoard, saveBoard, STORAGE_KEY } from "../state/storage";

/**
 * Owns the board: loads it, applies changes, saves every change and keeps other
 * open tabs in sync.
 */
export function useGoals() {
  const [board, setBoard] = useState<BoardState>(loadBoard);
  const [saveFailed, setSaveFailed] = useState(false);
  const latest = useRef(board);

  /** Saves and shows a new board. Returns the one it replaced, for undo. */
  const commit = useCallback((next: BoardState): BoardState => {
    const previous = latest.current;
    if (next !== previous) {
      latest.current = next;
      setBoard(next);
      setSaveFailed(!saveBoard(next));
    }
    return previous;
  }, []);

  useEffect(() => {
    function handleStorage(event: StorageEvent) {
      if (event.key !== STORAGE_KEY || event.newValue === null) return;
      try {
        const next = parseBoard(event.newValue);
        latest.current = next;
        setBoard(next);
      } catch {
        // The other tab wrote something this version can't read. Keep ours.
      }
    }
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  const api = useMemo(() => {
    const bind =
      <Args extends unknown[]>(
        action: (board: BoardState, ...args: Args) => BoardState,
      ) =>
      (...args: Args) =>
        commit(action(latest.current, ...args));

    return {
      /** Flips a goal and reports what happened, so the UI can celebrate. */
      toggleGoal(goalId: string) {
        commit(actions.toggleGoal(latest.current, goalId));
        const category = resolveBoard(latest.current).find(({ goals }) =>
          goals.some(({ id }) => id === goalId),
        );
        const goal = category?.goals.find(({ id }) => id === goalId);
        if (!category || !goal) return undefined;
        return {
          goal,
          category,
          categoryComplete: goal.done && isComplete(category),
        };
      },
      updateNote: bind(actions.updateNote),
      setDoneDate: bind(actions.setDoneDate),
      addGoal: bind(actions.addGoal),
      renameGoal: bind(actions.renameGoal),
      deleteGoal: bind(actions.deleteGoal),
      moveGoal: bind(actions.moveGoal),
      addCategory: bind(actions.addCategory),
      editCategory: bind(actions.editCategory),
      deleteCategory: bind(actions.deleteCategory),
      moveCategory: bind(actions.moveCategory),
      setCurrency: bind(actions.setCurrency),
      addTracker: bind(actions.addTracker),
      updateTracker: bind(actions.updateTracker),
      deleteTracker: bind(actions.deleteTracker),
      setReflection: bind(actions.setReflection),
      resetProgress: bind(actions.resetProgress),
      resetEverything: bind(actions.resetEverything),
      /** Throws an Error with a readable message if the file can't be used. */
      importProgress: (contents: string) =>
        commit(parseBoard(contents, latest.current)),
      exportProgress: () => JSON.stringify(latest.current, null, 2),
      /** The board right now, including changes React hasn't rendered yet. */
      latestBoard: () => latest.current,
      /** Puts back a board returned by an earlier change. */
      restore: (previous: BoardState) => commit(previous),
    };
  }, [commit]);

  const categories = useMemo(() => resolveBoard(board), [board]);

  return { board, categories, saveFailed, ...api };
}

export type GoalsApi = ReturnType<typeof useGoals>;
