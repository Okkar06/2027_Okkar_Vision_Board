import { isCalendarDate } from "../lib/dates";

export const BOARD_VERSION = 2;

export type GoalProgress = { done: boolean; note?: string; doneDate?: string };

export type TrackerKind = "savings" | "loan";

export type Tracker = {
  id: string;
  kind: TrackerKind;
  title: string;
  /** Goal this tracker can offer to tick. */
  goalId?: string;
  /** Savings target, or the original loan amount. */
  total: number | null;
  /** Saved so far, or paid so far. */
  current: number | null;
  /** Share of `total` that counts as reaching the goal. */
  fraction: number;
};

/** Everything the user changed relative to the seed data in goals.ts. */
export type BoardEdits = {
  categories: Record<string, { title?: string; emoji?: string }>;
  goals: Record<string, { text: string }>;
  addedCategories: { id: string; title: string; emoji: string }[];
  addedGoals: { id: string; text: string; categoryId: string }[];
  deletedCategories: string[];
  deletedGoals: string[];
  /** Goals that were moved to a different category. */
  goalHome: Record<string, string>;
  categoryOrder: string[];
  goalOrder: Record<string, string[]>;
};

export type BoardState = {
  version: typeof BOARD_VERSION;
  progress: Record<string, GoalProgress>;
  edits: BoardEdits;
  currency: string;
  trackers: Tracker[];
  /** Keyed "01" to "12". */
  reflections: Record<string, string>;
};

export const LIMITS = {
  goal: 200,
  title: 60,
  emoji: 16,
  note: 500,
  reflection: 400,
  currency: 5,
} as const;

export function createBoard(): BoardState {
  return {
    version: BOARD_VERSION,
    progress: {},
    edits: {
      categories: {},
      goals: {},
      addedCategories: [],
      addedGoals: [],
      deletedCategories: [],
      deletedGoals: [],
      goalHome: {},
      categoryOrder: [],
      goalOrder: {},
    },
    currency: "",
    trackers: [
      {
        id: "university-savings",
        kind: "savings",
        title: "University savings",
        goalId: "save-for-university",
        total: null,
        current: null,
        fraction: 1,
      },
      {
        id: "student-loan",
        kind: "loan",
        title: "Student loan",
        goalId: "student-loan",
        total: null,
        current: null,
        fraction: 0.5,
      },
    ],
    reflections: {},
  };
}

type Check<T> = (value: unknown) => value is T;

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

const isString: Check<string> = (value) => typeof value === "string";

const isOptionalString = (value: unknown) =>
  value === undefined || isString(value);

const isAmount = (value: unknown) =>
  value === null ||
  (typeof value === "number" && Number.isFinite(value) && value >= 0);

export const isGoalProgress: Check<GoalProgress> = (
  value,
): value is GoalProgress =>
  isRecord(value) &&
  typeof value.done === "boolean" &&
  isOptionalString(value.note) &&
  (value.doneDate === undefined ||
    (isString(value.doneDate) && isCalendarDate(value.doneDate)));

const isTracker: Check<Tracker> = (value): value is Tracker =>
  isRecord(value) &&
  isString(value.id) &&
  (value.kind === "savings" || value.kind === "loan") &&
  isString(value.title) &&
  isOptionalString(value.goalId) &&
  isAmount(value.total) &&
  isAmount(value.current) &&
  typeof value.fraction === "number" &&
  value.fraction > 0 &&
  value.fraction <= 1;

const isRecordOf =
  <T>(check: Check<T>): Check<Record<string, T>> =>
  (value): value is Record<string, T> =>
    isRecord(value) && Object.values(value).every(check);

const isListOf =
  <T>(check: Check<T>): Check<T[]> =>
  (value): value is T[] =>
    Array.isArray(value) && value.every(check);

const isEdits: Check<BoardEdits> = (value): value is BoardEdits =>
  isRecord(value) &&
  isRecordOf(
    (item): item is { title?: string; emoji?: string } =>
      isRecord(item) &&
      isOptionalString(item.title) &&
      isOptionalString(item.emoji),
  )(value.categories) &&
  isRecordOf(
    (item): item is { text: string } => isRecord(item) && isString(item.text),
  )(value.goals) &&
  isListOf(
    (item): item is BoardEdits["addedCategories"][number] =>
      isRecord(item) &&
      isString(item.id) &&
      isString(item.title) &&
      isString(item.emoji),
  )(value.addedCategories) &&
  isListOf(
    (item): item is BoardEdits["addedGoals"][number] =>
      isRecord(item) &&
      isString(item.id) &&
      isString(item.text) &&
      isString(item.categoryId),
  )(value.addedGoals) &&
  isListOf(isString)(value.deletedCategories) &&
  isListOf(isString)(value.deletedGoals) &&
  isRecordOf(isString)(value.goalHome) &&
  isListOf(isString)(value.categoryOrder) &&
  isRecordOf(isListOf(isString))(value.goalOrder);

export const isBoardState: Check<BoardState> = (value): value is BoardState =>
  isRecord(value) &&
  value.version === BOARD_VERSION &&
  isRecordOf(isGoalProgress)(value.progress) &&
  isEdits(value.edits) &&
  isString(value.currency) &&
  isListOf(isTracker)(value.trackers) &&
  isRecordOf(isString)(value.reflections) &&
  Object.keys(value.reflections).every((key) => /^(0[1-9]|1[0-2])$/.test(key));
