import { initialCategories, type Category, type Goal } from "../data/goals";
import type { BoardState } from "./schema";

/** Puts items in the saved order. Items the order doesn't know go last. */
function applyOrder<T extends { id: string }>(
  items: T[],
  order: string[] = [],
): T[] {
  const rank = new Map(order.map((id, index) => [id, index]));
  return items
    .map((item, index) => ({
      item,
      rank: rank.get(item.id) ?? order.length + index,
    }))
    .sort((a, b) => a.rank - b.rank)
    .map(({ item }) => item);
}

function uniqueById<T extends { id: string }>(items: T[]): T[] {
  return [...new Map(items.map((item) => [item.id, item])).values()];
}

/** Layers the user's edits and progress on top of the seed data. */
export function resolveBoard(
  board: BoardState,
  seed: Category[] = initialCategories,
): Category[] {
  const { edits, progress } = board;
  const deletedCategories = new Set(edits.deletedCategories);
  const deletedGoals = new Set(edits.deletedGoals);

  const seedCategoryIds = new Set(seed.map(({ id }) => id));
  const categories = applyOrder(
    [
      ...seed,
      ...uniqueById(edits.addedCategories).filter(
        ({ id }) => !seedCategoryIds.has(id),
      ),
    ].filter(({ id }) => !deletedCategories.has(id)),
    edits.categoryOrder,
  ).map(({ id, title, emoji }) => ({
    id,
    title,
    emoji,
    ...edits.categories[id],
  }));

  const known = new Set(categories.map(({ id }) => id));
  const members = new Map<string, Goal[]>(categories.map(({ id }) => [id, []]));

  const place = (goal: Goal, defaultHome: string, isCustom: boolean) => {
    if (deletedGoals.has(goal.id)) return;
    const moved = edits.goalHome[goal.id];
    const home = moved && known.has(moved) ? moved : defaultHome;
    // A custom goal must never vanish because goals.ts dropped its category.
    const target = known.has(home)
      ? home
      : isCustom
        ? categories[0]?.id
        : undefined;
    if (!target) return;

    const saved = progress[goal.id];
    const done = saved?.done ?? goal.done;
    const note = saved?.note ?? goal.note;
    const doneDate = done ? (saved?.doneDate ?? goal.doneDate) : undefined;
    members.get(target)?.push({
      id: goal.id,
      text: edits.goals[goal.id]?.text ?? goal.text,
      done,
      ...(note === undefined ? {} : { note }),
      ...(doneDate === undefined ? {} : { doneDate }),
    });
  };

  const seedGoalIds = new Set<string>();
  for (const category of seed) {
    for (const goal of category.goals) {
      seedGoalIds.add(goal.id);
      place(goal, category.id, false);
    }
  }
  for (const { id, text, categoryId } of uniqueById(edits.addedGoals)) {
    if (!seedGoalIds.has(id))
      place({ id, text, done: false }, categoryId, true);
  }

  return categories.map(({ id, title, emoji }) => ({
    id,
    title,
    emoji,
    goals: applyOrder(members.get(id) ?? [], edits.goalOrder[id]),
  }));
}

export function countGoals(categories: Category[]) {
  const goals = categories.flatMap((category) => category.goals);
  const done = goals.filter((goal) => goal.done).length;
  const total = goals.length;
  return {
    done,
    total,
    percent: total === 0 ? 0 : Math.round((done / total) * 100),
  };
}

export function isComplete(category: Category): boolean {
  return category.goals.length > 0 && category.goals.every(({ done }) => done);
}
