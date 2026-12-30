import { useEffect, useState } from "react";
import { initialCategories, type Category, type Goal } from "../data/goals";

export const STORAGE_KEY = "vb2027:progress";

type GoalProgress = Pick<Goal, "id" | "done"> &
  Partial<Pick<Goal, "note" | "doneDate">>;

type CategoryProgress = {
  id: string;
  goals: GoalProgress[];
};

type ProgressSnapshot = {
  version: 1;
  categories: CategoryProgress[];
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isGoalProgress(value: unknown): value is GoalProgress {
  if (
    !isRecord(value) ||
    typeof value.id !== "string" ||
    typeof value.done !== "boolean"
  ) {
    return false;
  }

  return (
    (value.note === undefined || typeof value.note === "string") &&
    (value.doneDate === undefined ||
      (typeof value.doneDate === "string" &&
        /^\d{4}-\d{2}-\d{2}$/.test(value.doneDate)))
  );
}

function parseProgress(value: unknown): ProgressSnapshot | null {
  if (
    !isRecord(value) ||
    value.version !== 1 ||
    !Array.isArray(value.categories)
  ) {
    return null;
  }

  const categories: CategoryProgress[] = [];
  for (const category of value.categories) {
    if (
      !isRecord(category) ||
      typeof category.id !== "string" ||
      !Array.isArray(category.goals) ||
      !category.goals.every(isGoalProgress)
    ) {
      return null;
    }

    categories.push({ id: category.id, goals: category.goals });
  }

  return { version: 1, categories };
}

function mergeProgress(snapshot: ProgressSnapshot): Category[] {
  const progressByCategory = new Map(
    snapshot.categories.map((category) => [
      category.id,
      new Map(category.goals.map((goal) => [goal.id, goal])),
    ]),
  );

  return initialCategories.map((category) => ({
    ...category,
    goals: category.goals.map((goal) => {
      const progress = progressByCategory.get(category.id)?.get(goal.id);
      return progress
        ? {
            ...goal,
            done: progress.done,
            ...(progress.note === undefined ? {} : { note: progress.note }),
            ...(progress.doneDate === undefined
              ? {}
              : { doneDate: progress.doneDate }),
          }
        : { ...goal };
    }),
  }));
}

function loadProgress(): Category[] {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const snapshot = parseProgress(JSON.parse(stored) as unknown);
      if (snapshot) return mergeProgress(snapshot);
    }
  } catch {
    return initialCategories;
  }

  return initialCategories;
}

function createSnapshot(categories: Category[]): ProgressSnapshot {
  return {
    version: 1,
    categories: categories.map((category) => ({
      id: category.id,
      goals: category.goals.map(({ id, done, note, doneDate }) => ({
        id,
        done,
        ...(note === undefined ? {} : { note }),
        ...(doneDate === undefined ? {} : { doneDate }),
      })),
    })),
  };
}

function today(): string {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function useGoals() {
  const [categories, setCategories] = useState<Category[]>(loadProgress);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(createSnapshot(categories)),
      );
    } catch {
      return;
    }
  }, [categories]);

  function toggleGoal(goalId: string) {
    setCategories((current) =>
      current.map((category) => ({
        ...category,
        goals: category.goals.map((goal) =>
          goal.id === goalId
            ? {
                ...goal,
                done: !goal.done,
                doneDate: goal.done ? undefined : today(),
              }
            : goal,
        ),
      })),
    );
  }

  function updateNote(goalId: string, note: string) {
    setCategories((current) =>
      current.map((category) => ({
        ...category,
        goals: category.goals.map((goal) =>
          goal.id === goalId ? { ...goal, note } : goal,
        ),
      })),
    );
  }

  function importProgress(contents: string) {
    const snapshot = parseProgress(JSON.parse(contents) as unknown);
    if (!snapshot)
      throw new Error("This file is not a valid 2027 vision board backup.");
    setCategories(mergeProgress(snapshot));
  }

  function resetProgress() {
    setCategories(
      initialCategories.map((category) => ({
        ...category,
        goals: category.goals.map((goal) => ({ ...goal })),
      })),
    );
  }

  return { categories, toggleGoal, updateNote, importProgress, resetProgress };
}
