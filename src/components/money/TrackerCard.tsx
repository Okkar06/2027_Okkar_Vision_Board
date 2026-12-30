import { useId } from "react";
import { trackerProgress } from "../../state/actions";
import { focusSoon } from "../../lib/focus";
import { LIMITS, type Tracker } from "../../state/schema";
import { useBoard } from "../BoardContext";
import { InlineField } from "../InlineField";
import { Icon } from "../journal/Doodles";
import { AmountField } from "./AmountField";
import { LoanTrail, SavingsJar } from "./MoneyArt";

const FRACTIONS = [
  { value: 0.25, label: "¼ of the loan" },
  { value: 0.5, label: "½ of the loan" },
  { value: 0.75, label: "¾ of the loan" },
  { value: 1, label: "The whole loan" },
];

export function TrackerCard({ tracker }: { tracker: Tracker }) {
  const {
    board,
    categories,
    updateTracker,
    deleteTracker,
    offerUndo,
    toggleGoal,
  } = useBoard();
  const id = useId();
  const progress = trackerProgress(tracker);
  const goal = categories
    .flatMap(({ goals }) => goals)
    .find((item) => item.id === tracker.goalId);
  const isLoan = tracker.kind === "loan";
  const money = (amount: number) =>
    `${board.currency}${amount.toLocaleString("en", { maximumFractionDigits: 2 })}`;

  return (
    <section
      className="card p-4 focus-within:border-control sm:p-5"
      aria-labelledby={`tracker-${tracker.id}`}
    >
      <h2 id={`tracker-${tracker.id}`} tabIndex={-1} className="sr-only">
        {tracker.title}
      </h2>
      <div className="flex items-center gap-1">
        <InlineField
          label={`Tracker name: ${tracker.title}`}
          value={tracker.title}
          maxLength={LIMITS.title}
          className="title border-transparent bg-transparent px-1 text-2xl hover:border-line"
          onCommit={(title) => {
            if (title.trim())
              updateTracker(tracker.id, { title: title.trim() });
          }}
        />
        <button
          type="button"
          className="icon-btn"
          aria-label={`Delete ${tracker.title}`}
          onClick={() => {
            offerUndo(`Deleted ${tracker.title}.`, deleteTracker(tracker.id));
            focusSoon("add-savings");
          }}
        >
          <Icon name="bin" />
        </button>
      </div>

      {isLoan ? (
        <LoanTrail share={progress?.share ?? 0} goal={tracker.fraction} />
      ) : (
        <SavingsJar share={progress?.share ?? 0} />
      )}

      <p className="mb-4 text-center" aria-live="polite">
        {progress ? (
          <>
            <span className="title block text-4xl">{progress.percent}%</span>
            <span className="hand text-xl text-ink-soft">
              {progress.reached
                ? "You made it!"
                : `${money(progress.remaining)} to go`}
            </span>
          </>
        ) : (
          <span className="hand text-xl text-ink-soft">
            {isLoan
              ? "Fill in both amounts to start the trail."
              : "Fill in both amounts to start the jar."}
          </span>
        )}
      </p>

      <div className="grid grid-cols-2 items-start gap-3">
        <AmountField
          label={isLoan ? "Paid so far" : "Saved so far"}
          context={tracker.title}
          currency={board.currency}
          value={tracker.current}
          onCommit={(current) => updateTracker(tracker.id, { current })}
        />
        <AmountField
          label={isLoan ? "Full loan" : "Target"}
          context={tracker.title}
          currency={board.currency}
          value={tracker.total}
          onCommit={(total) => updateTracker(tracker.id, { total })}
        />
        {isLoan && (
          <div className="col-span-2">
            <label
              htmlFor={`${id}-fraction`}
              className="mb-1 block text-sm font-semibold"
            >
              Goal for 2027
              <span className="sr-only"> for {tracker.title}</span>
            </label>
            <select
              id={`${id}-fraction`}
              className="field"
              value={tracker.fraction}
              onChange={(event) =>
                updateTracker(tracker.id, {
                  fraction: Number(event.target.value),
                })
              }
            >
              {!FRACTIONS.some(({ value }) => value === tracker.fraction) && (
                <option value={tracker.fraction}>
                  {Math.round(tracker.fraction * 100)}% of the loan
                </option>
              )}
              {FRACTIONS.map(({ value, label }) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {goal && progress?.reached && !goal.done && (
        <button
          type="button"
          className="btn btn-main mt-4 w-full"
          onClick={(event) => {
            const box = event.currentTarget.getBoundingClientRect();
            toggleGoal(goal.id, {
              x: box.left + box.width / 2,
              y: box.top,
            });
          }}
        >
          Tick “{goal.text}”
        </button>
      )}
    </section>
  );
}
