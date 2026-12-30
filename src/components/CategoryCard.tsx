import type { Category } from "../data/goals";
import { GoalItem } from "./GoalItem";

type CategoryCardProps = {
  category: Category;
  onToggle: (goalId: string) => void;
  onNoteChange: (goalId: string, note: string) => void;
};

export function CategoryCard({
  category,
  onToggle,
  onNoteChange,
}: CategoryCardProps) {
  const completed = category.goals.filter((goal) => goal.done).length;

  return (
    <section
      className="rounded-lg border border-stone-200 bg-white p-4"
      aria-labelledby={`category-${category.id}`}
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2
          id={`category-${category.id}`}
          className="font-semibold text-stone-900"
        >
          <span className="mr-2" aria-hidden="true">
            {category.emoji}
          </span>
          {category.title}
        </h2>
        <span
          className="text-xs text-stone-500"
          aria-label={`${completed} of ${category.goals.length} complete`}
        >
          {completed}/{category.goals.length}
        </span>
      </div>
      <progress
        className="mb-2 h-1.5 w-full accent-stone-700"
        value={completed}
        max={category.goals.length}
        aria-label={`${category.title} progress`}
      />
      <ul>
        {category.goals.map((goal) => (
          <GoalItem
            key={goal.id}
            goal={goal}
            onToggle={onToggle}
            onNoteChange={onNoteChange}
          />
        ))}
      </ul>
    </section>
  );
}
