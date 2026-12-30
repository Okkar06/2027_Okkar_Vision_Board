import { useEffect, useState } from "react";
import { useBoard } from "../components/BoardContext";
import { CategoryCard } from "../components/CategoryCard";
import { CategoryEditor, NewCategoryForm } from "../components/CategoryEditor";
import { Icon } from "../components/journal/Doodles";
import { ViewTitle } from "../components/ViewTitle";
import type { Category } from "../data/goals";
import { useGoalDrag } from "../hooks/useGoalDrag";
import { prefersReducedMotion } from "../lib/petals";

/** Splits categories in order so both pages of the spread are about as long. */
function splitPages(categories: Category[]): [Category[], Category[]] {
  const weight = ({ goals }: Category) => goals.length + 2;
  const total = categories.reduce((sum, item) => sum + weight(item), 0);
  let left = 0;
  let index = 0;
  while (index < categories.length) {
    const next = left + weight(categories[index]!);
    if (next - total / 2 > total / 2 - left) break;
    left = next;
    index += 1;
  }
  return [categories.slice(0, index), categories.slice(index)];
}

export default function GoalsView({ section }: { section?: string }) {
  const { categories, moveGoal } = useBoard();
  const { draggingId, startDrag } = useGoalDrag(moveGoal);
  const [editing, setEditing] = useState(false);
  const [left, right] = splitPages(categories);

  useEffect(() => {
    if (!section) return;
    const heading = document.getElementById(`category-${section}`);
    heading?.focus({ preventScroll: true });
    heading?.scrollIntoView({
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    });
  }, [section]);

  const renderCategory = (category: Category) =>
    editing ? (
      <CategoryEditor
        key={category.id}
        category={category}
        index={categories.indexOf(category)}
        categories={categories}
        draggingId={draggingId}
        onDragStart={startDrag}
      />
    ) : (
      <CategoryCard key={category.id} category={category} />
    );

  return (
    <div className="spread spread-md">
      <div className="page space-y-9">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <ViewTitle>My goals</ViewTitle>
          <button
            type="button"
            className="btn"
            aria-pressed={editing}
            onClick={() => setEditing(!editing)}
          >
            <span className="size-5">
              <Icon name="pen" />
            </span>
            Edit board
          </button>
        </div>
        {categories.length === 0 && !editing && (
          <p className="hand text-2xl text-ink-soft">
            These pages are waiting for their first goals. Choose Edit board to
            write some.
          </p>
        )}
        {left.map(renderCategory)}
      </div>
      <div className="page space-y-9">
        {right.map(renderCategory)}
        {editing && <NewCategoryForm />}
      </div>
    </div>
  );
}
