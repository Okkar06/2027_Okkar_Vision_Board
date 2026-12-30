import { useState, type FormEvent } from "react";
import type { Category, Goal } from "../data/goals";
import { LIMITS } from "../state/schema";
import { useBoard } from "./BoardContext";
import { InlineField } from "./InlineField";
import { Icon, type IconName } from "./journal/Doodles";

/** Focus something that only exists, or only settles, after the next render. */
export function focusSoon(id: string) {
  requestAnimationFrame(() => document.getElementById(id)?.focus());
}

function ToolButton({
  id,
  icon,
  label,
  disabled = false,
  onClick,
}: {
  id?: string;
  icon: IconName;
  label: string;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      id={id}
      type="button"
      className="icon-btn"
      aria-label={label}
      aria-disabled={disabled || undefined}
      onClick={() => {
        if (!disabled) onClick();
      }}
    >
      <Icon name={icon} />
    </button>
  );
}

function GoalRow({
  goal,
  index,
  category,
  categories,
}: {
  goal: Goal;
  index: number;
  category: Category;
  categories: Category[];
}) {
  const { renameGoal, moveGoal, deleteGoal, offerUndo, announce } = useBoard();
  const [dragging, setDragging] = useState(false);
  const [open, setOpen] = useState(false);
  const last = category.goals.length - 1;

  function step(offset: number) {
    moveGoal(goal.id, category.id, index + offset);
    announce(
      `${goal.text}, now ${index + offset + 1} of ${last + 1} in ${category.title}.`,
    );
    focusSoon(`${offset < 0 ? "up" : "down"}-${goal.id}`);
  }

  function startDrag() {
    setDragging(true);

    function handleMove(event: PointerEvent) {
      const under = document.elementFromPoint(event.clientX, event.clientY);
      const row = under?.closest<HTMLElement>("[data-goal]");
      const list = under?.closest<HTMLElement>("[data-goals]");
      if (!list || row?.dataset.goal === goal.id) return;
      const rows = [...list.querySelectorAll<HTMLElement>("[data-goal]")];
      const others = rows.filter((item) => item.dataset.goal !== goal.id);
      let target = others.length;
      if (row) {
        const box = row.getBoundingClientRect();
        const below = event.clientY > box.top + box.height / 2;
        target = others.indexOf(row) + (below ? 1 : 0);
      }
      moveGoal(goal.id, list.dataset.goals!, target);
    }

    function stop() {
      setDragging(false);
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", stop);
      window.removeEventListener("pointercancel", stop);
    }

    window.addEventListener("pointermove", handleMove);
    window.addEventListener("pointerup", stop);
    window.addEventListener("pointercancel", stop);
  }

  return (
    <li data-goal={goal.id} className={`py-1 ${dragging ? "dragging" : ""}`}>
      <div className="grid grid-cols-[2rem_minmax(0,1fr)_2.75rem] items-center">
        <span
          className="grid h-11 cursor-grab touch-none place-items-center text-ink-soft"
          aria-hidden="true"
          title="Drag to reorder"
          onPointerDown={(event) => {
            event.preventDefault();
            startDrag();
          }}
        >
          <span className="size-5">
            <Icon name="grip" />
          </span>
        </span>
        <InlineField
          id={`edit-${goal.id}`}
          label={`Goal: ${goal.text}`}
          value={goal.text}
          maxLength={LIMITS.goal}
          className="hand text-xl"
          onCommit={(text) => renameGoal(goal.id, text)}
        />
        <button
          type="button"
          className="icon-btn"
          aria-expanded={open}
          aria-label={`Move or delete ${goal.text}`}
          onClick={() => setOpen(!open)}
        >
          <Icon name="more" />
        </button>
      </div>
      {open && (
        <div className="turn-in mt-1 flex items-center pl-7">
          <ToolButton
            id={`up-${goal.id}`}
            icon="up"
            label={`Move ${goal.text} up`}
            disabled={index === 0}
            onClick={() => step(-1)}
          />
          <ToolButton
            id={`down-${goal.id}`}
            icon="down"
            label={`Move ${goal.text} down`}
            disabled={index === last}
            onClick={() => step(1)}
          />
          <select
            id={`home-${goal.id}`}
            className="field mx-1 flex-1 text-sm"
            aria-label={`Category for ${goal.text}`}
            value={category.id}
            onChange={(event) => {
              const to = categories.find(
                ({ id }) => id === event.target.value,
              )!;
              moveGoal(goal.id, to.id, to.goals.length);
              announce(`${goal.text} moved to ${to.title}.`);
              focusSoon(`edit-${goal.id}`);
            }}
          >
            {categories.map(({ id, title }) => (
              <option key={id} value={id}>
                {title}
              </option>
            ))}
          </select>
          <ToolButton
            icon="bin"
            label={`Delete ${goal.text}`}
            onClick={() => {
              const next =
                category.goals[index + 1] ?? category.goals[index - 1];
              offerUndo(`Deleted “${goal.text}”.`, deleteGoal(goal.id));
              focusSoon(next ? `edit-${next.id}` : `add-${category.id}`);
            }}
          />
        </div>
      )}
    </li>
  );
}

export function CategoryEditor({
  category,
  index,
  categories,
}: {
  category: Category;
  index: number;
  categories: Category[];
}) {
  const board = useBoard();
  const [draft, setDraft] = useState("");
  const last = categories.length - 1;

  function step(offset: number) {
    board.moveCategory(category.id, offset);
    board.announce(
      `${category.title}, now ${index + offset + 1} of ${last + 1}.`,
    );
    focusSoon(`${offset < 0 ? "up" : "down"}-${category.id}`);
  }

  function addGoal(event: FormEvent) {
    event.preventDefault();
    if (!draft.trim()) return;
    board.addGoal(category.id, draft);
    board.announce(`Added ${draft.trim()} to ${category.title}.`);
    setDraft("");
  }

  return (
    <section
      className="card p-3 sm:p-4"
      aria-labelledby={`category-${category.id}`}
    >
      <h2 id={`category-${category.id}`} tabIndex={-1} className="sr-only">
        Edit {category.title}
      </h2>
      <div className="grid grid-cols-[3.5rem_minmax(0,1fr)] gap-2">
        <InlineField
          label={`Emoji for ${category.title}`}
          value={category.emoji}
          maxLength={LIMITS.emoji}
          className="px-1 text-center text-xl"
          onCommit={(emoji) => board.editCategory(category.id, { emoji })}
        />
        <InlineField
          id={`title-${category.id}`}
          label={`Category name: ${category.title}`}
          value={category.title}
          maxLength={LIMITS.title}
          className="title text-2xl"
          onCommit={(title) => board.editCategory(category.id, { title })}
        />
      </div>
      <div className="mt-1 flex justify-end">
        <ToolButton
          id={`up-${category.id}`}
          icon="up"
          label={`Move ${category.title} earlier`}
          disabled={index === 0}
          onClick={() => step(-1)}
        />
        <ToolButton
          id={`down-${category.id}`}
          icon="down"
          label={`Move ${category.title} later`}
          disabled={index === last}
          onClick={() => step(1)}
        />
        <ToolButton
          icon="bin"
          label={`Delete ${category.title} and its goals`}
          onClick={() => {
            const next = categories[index + 1] ?? categories[index - 1];
            board.offerUndo(
              `Deleted ${category.title} and its goals.`,
              board.deleteCategory(category.id),
            );
            focusSoon(next ? `title-${next.id}` : "new-category");
          }}
        />
      </div>
      <ul data-goals={category.id} className="min-h-4">
        {category.goals.map((goal, goalIndex) => (
          <GoalRow
            key={goal.id}
            goal={goal}
            index={goalIndex}
            category={category}
            categories={categories}
          />
        ))}
      </ul>
      <form className="mt-3 flex gap-2" onSubmit={addGoal}>
        <input
          id={`add-${category.id}`}
          className="field hand text-xl"
          aria-label={`New goal in ${category.title}`}
          placeholder="New goal"
          maxLength={LIMITS.goal}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
        />
        <button className="btn" type="submit">
          Add
          <span className="sr-only"> goal to {category.title}</span>
        </button>
      </form>
    </section>
  );
}

export function NewCategoryForm() {
  const { addCategory, announce } = useBoard();
  const [title, setTitle] = useState("");
  const [emoji, setEmoji] = useState("🌸");

  return (
    <form
      className="card p-4"
      onSubmit={(event) => {
        event.preventDefault();
        if (!title.trim()) return;
        addCategory(title, emoji);
        announce(`Added the category ${title.trim()}.`);
        setTitle("");
        setEmoji("🌸");
      }}
    >
      <h2 className="mb-2 text-2xl">Add a category</h2>
      <div className="grid grid-cols-[3.5rem_minmax(0,1fr)_auto] gap-2">
        <input
          className="field px-1 text-center text-xl"
          aria-label="Emoji for the new category"
          maxLength={LIMITS.emoji}
          value={emoji}
          onChange={(event) => setEmoji(event.target.value)}
        />
        <input
          id="new-category"
          className="field hand text-xl"
          aria-label="Name of the new category"
          placeholder="Name"
          maxLength={LIMITS.title}
          value={title}
          onChange={(event) => setTitle(event.target.value)}
        />
        <button className="btn" type="submit">
          Add<span className="sr-only"> category</span>
        </button>
      </div>
    </form>
  );
}
