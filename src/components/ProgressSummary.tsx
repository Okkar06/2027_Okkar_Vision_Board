import type { Category } from "../data/goals";

type ProgressSummaryProps = {
  categories: Category[];
};

export function ProgressSummary({ categories }: ProgressSummaryProps) {
  return (
    <section aria-labelledby="summary-heading" className="space-y-3">
      <h2 id="summary-heading" className="text-lg font-semibold text-stone-900">
        Progress by category
      </h2>
      <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((category) => {
          const completed = category.goals.filter((goal) => goal.done).length;
          return (
            <li
              key={category.id}
              className="flex justify-between gap-2 text-sm text-stone-600"
            >
              <span>
                <span aria-hidden="true">{category.emoji}</span>{" "}
                {category.title}
              </span>
              <span>
                {completed}/{category.goals.length}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
