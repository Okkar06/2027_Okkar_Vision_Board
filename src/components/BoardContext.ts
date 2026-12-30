import { createContext, useContext } from "react";
import type { GoalsApi } from "../hooks/useGoals";
import type { BoardState } from "../state/schema";

export type BoardContextValue = Omit<GoalsApi, "toggleGoal"> & {
  /** Ticks or unticks a goal, with petals from `origin` and an announcement. */
  toggleGoal: (goalId: string, origin: { x: number; y: number }) => void;
  /** Tells screen readers what happened. */
  announce: (message: string) => void;
  /** Shows a message with an Undo button that brings back `previous`. */
  offerUndo: (message: string, previous: BoardState) => void;
};

export const BoardContext = createContext<BoardContextValue | null>(null);

export function useBoard(): BoardContextValue {
  const value = useContext(BoardContext);
  if (!value) throw new Error("useBoard needs a BoardContext provider.");
  return value;
}
