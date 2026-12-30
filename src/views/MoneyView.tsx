import { useBoard } from "../components/BoardContext";
import { TrackerCard } from "../components/money/TrackerCard";
import { ViewTitle } from "../components/ViewTitle";
import { focusSoon } from "../lib/focus";
import { LIMITS, type TrackerKind } from "../state/schema";

export default function MoneyView() {
  const { board, setCurrency, addTracker, latestBoard, announce } = useBoard();

  function add(kind: TrackerKind) {
    addTracker(kind);
    const added = latestBoard().trackers.at(-1)!;
    announce(`Added ${added.title}.`);
    focusSoon(`tracker-${added.id}`);
  }

  const left = board.trackers.filter((_, index) => index % 2 === 0);
  const right = board.trackers.filter((_, index) => index % 2 === 1);

  return (
    <div className="spread spread-md">
      <div className="page space-y-6">
        <div>
          <ViewTitle>Money pots</ViewTitle>
          <p className="hand mt-3 text-xl leading-7 text-ink-soft">
            These amounts stay on this device and in the backups you export.
          </p>
        </div>
        {left.map((tracker) => (
          <TrackerCard key={tracker.id} tracker={tracker} />
        ))}
      </div>
      <div className="page space-y-6">
        <div className="flex items-center gap-3 min-[700px]:min-h-24 min-[700px]:justify-end">
          <label htmlFor="currency" className="text-sm font-semibold">
            Currency sign
          </label>
          <input
            id="currency"
            className="field !w-24"
            type="text"
            autoComplete="off"
            maxLength={LIMITS.currency}
            value={board.currency}
            onChange={(event) => setCurrency(event.target.value)}
          />
        </div>
        {right.map((tracker) => (
          <TrackerCard key={tracker.id} tracker={tracker} />
        ))}
        <div className="flex gap-3">
          <button
            id="add-savings"
            type="button"
            className="btn flex-1"
            onClick={() => add("savings")}
          >
            Add savings
          </button>
          <button
            type="button"
            className="btn flex-1"
            onClick={() => add("loan")}
          >
            Add loan
          </button>
        </div>
      </div>
    </div>
  );
}
