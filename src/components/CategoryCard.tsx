import type { Category } from "../data/goals";
import { isComplete } from "../state/resolve";
import { GoalItem } from "./GoalItem";
import { Crown } from "./journal/Doodles";
import { Highlight } from "./journal/Highlight";

export function CategoryCard({ category }: { category: Category }) {
  const completed = category.goals.filter((goal) => goal.done).length;
  const total = category.goals.length;

  return (
    <section aria-labelledby={`category-${category.id}`}>
      <div className="mb-2 flex items-end justify-between gap-3">
        <h2
          id={`category-${category.id}`}
          tabIndex={-1}
          className="relative min-w-0 scroll-mt-6 text-3xl"
        >
          <Highlight seed={category.id}>
            <span className="mr-1.5 text-2xl" aria-hidden="true">
              {category.emoji}
            </span>
            {category.title}
          </Highlight>
          {isComplete(category) && (
            <Crown className="stamp-in absolute -right-5 -top-4 w-9 rotate-12" />
          )}
        </h2>
        <p className="hand shrink-0 text-lg text-ink-soft">
          <span aria-hidden="true">
            {completed}/{total}
          </span>
          <span className="sr-only">
            {completed} of {total} done
          </span>
        </p>
      </div>
      {total === 0 ? (
        <p className="hand text-lg text-ink-soft">
          Nothing here yet. Choose Edit board to add a goal.
        </p>
      ) : (
        <ul>
          {category.goals.map((goal) => (
            <GoalItem key={goal.id} goal={goal} />
          ))}
        </ul>
      )}
    </section>
  );
}
