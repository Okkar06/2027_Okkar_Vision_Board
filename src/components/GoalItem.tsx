import { useId, useRef, useState } from "react";
import type { Goal } from "../data/goals";
import { formatDate } from "../lib/dates";
import { LIMITS } from "../state/schema";
import { useBoard } from "./BoardContext";
import { Icon } from "./journal/Doodles";
import { InkCheckbox } from "./journal/InkCheckbox";
import { InkStrike } from "./journal/InkStrike";

export function GoalItem({ goal }: { goal: Goal }) {
  const { toggleGoal, updateNote } = useBoard();
  const id = useId();
  const text = useRef<HTMLSpanElement>(null);
  const [justTicked, setJustTicked] = useState(false);
  const [noteOpen, setNoteOpen] = useState(false);

  return (
    <li className="goal">
      <InkCheckbox
        id={`${id}-tick`}
        checked={goal.done}
        animate={justTicked}
        onChange={(event) => {
          const box = event.currentTarget.getBoundingClientRect();
          setJustTicked(!goal.done);
          toggleGoal(goal.id, {
            x: box.left + box.width / 2,
            y: box.top + box.height / 2,
          });
        }}
      />
      <div className="min-w-0">
        <label
          htmlFor={`${id}-tick`}
          className="goal-text"
          data-done={goal.done}
        >
          <span ref={text}>{goal.text}</span>
          {goal.done && <InkStrike target={text} animate={justTicked} />}
        </label>
        {goal.doneDate && (
          <p className="hand -mt-1 text-base text-sage-ink">
            Done {formatDate(goal.doneDate)}
          </p>
        )}
        {noteOpen ? (
          <input
            id={`${id}-note`}
            className="field hand turn-in mb-2 text-lg"
            aria-label={`Note for ${goal.text}`}
            type="text"
            autoFocus
            maxLength={LIMITS.note}
            value={goal.note ?? ""}
            placeholder="A little note"
            onChange={(event) => updateNote(goal.id, event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === "Escape") {
                setNoteOpen(false);
                document.getElementById(`${id}-pen`)?.focus();
              }
            }}
          />
        ) : (
          goal.note && (
            <p className="hand mb-2 text-lg leading-6 text-lavender-ink [overflow-wrap:anywhere]">
              {goal.note}
            </p>
          )
        )}
      </div>
      <button
        id={`${id}-pen`}
        type="button"
        className="icon-btn"
        aria-expanded={noteOpen}
        aria-label={`${goal.note ? "Edit" : "Add"} note for ${goal.text}`}
        onClick={() => setNoteOpen(!noteOpen)}
      >
        <Icon name="pen" />
      </button>
    </li>
  );
}
