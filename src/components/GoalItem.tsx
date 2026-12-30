import type { Goal } from "../data/goals";

type GoalItemProps = {
  goal: Goal;
  onToggle: (goalId: string) => void;
  onNoteChange: (goalId: string, note: string) => void;
};

export function GoalItem({ goal, onToggle, onNoteChange }: GoalItemProps) {
  const checkboxId = `goal-${goal.id}`;
  const noteId = `note-${goal.id}`;

  return (
    <li className="space-y-2 border-b border-stone-100 py-3 last:border-b-0">
      <div className="flex items-start gap-3">
        <input
          id={checkboxId}
          className="mt-1 size-4 accent-stone-700"
          type="checkbox"
          checked={goal.done}
          onChange={() => onToggle(goal.id)}
        />
        <div className="min-w-0 flex-1">
          <label
            className={`cursor-pointer text-sm ${goal.done ? "text-stone-500 line-through" : "text-stone-800"}`}
            htmlFor={checkboxId}
          >
            {goal.text}
          </label>
          {goal.doneDate && (
            <p className="mt-1 text-xs text-stone-500">
              Completed {goal.doneDate}
            </p>
          )}
          <label className="sr-only" htmlFor={noteId}>
            Note for {goal.text}
          </label>
          <input
            id={noteId}
            className="mt-2 w-full rounded border border-stone-200 bg-white px-2 py-1 text-sm text-stone-700 placeholder:text-stone-400 focus:outline-2 focus:outline-offset-1 focus:outline-stone-500"
            type="text"
            value={goal.note ?? ""}
            placeholder="Add a note (optional)"
            onChange={(event) => onNoteChange(goal.id, event.target.value)}
          />
        </div>
      </div>
    </li>
  );
}
