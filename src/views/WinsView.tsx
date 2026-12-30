import { useRef, useState, type CSSProperties } from "react";
import { useBoard } from "../components/BoardContext";
import { Flower, Icon, Sprig } from "../components/journal/Doodles";
import { Highlight } from "../components/journal/Highlight";
import { Mascot } from "../components/journal/Mascot";
import { ViewTitle } from "../components/ViewTitle";
import type { Goal } from "../data/goals";
import { linkTo } from "../hooks/useHashRoute";
import { focusSoon } from "../lib/focus";
import { BOARD_YEAR, formatDate, MONTHS, today } from "../lib/dates";

type Win = Goal & { category: string; emoji: string };

const TAPES = ["highlight", "lavender", "sage"];

function WinCard({ win, index }: { win: Win; index: number }) {
  const { setDoneDate, announce, offerUndo } = useBoard();
  const input = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");
  const [picking, setPicking] = useState(false);
  const [draft, setDraft] = useState("");

  const dateId = `date-${win.id}`;

  function close() {
    setPicking(false);
    setError("");
  }

  /** Saves a complete date. An unfinished one never replaces the saved date. */
  function save(refocus: boolean) {
    const isUnfinished = !draft || Boolean(input.current?.validity.badInput);
    if (isUnfinished && !refocus) return close();
    if (isUnfinished || draft < "2000-01-01" || draft > today()) {
      setError("Enter a full date, up to today.");
      return;
    }
    close();
    if (draft !== win.doneDate) {
      setDoneDate(win.id, draft);
      announce(`${win.text}, finished ${formatDate(draft)}.`);
    }
    if (refocus) focusSoon(dateId);
  }

  return (
    <li
      className="card px-4 pb-3 pt-6"
      style={{ rotate: `${[-0.8, 0.7, -0.4, 1][index % 4]}deg` }}
    >
      <span
        className="washi -top-3 left-6 h-6 w-20 -rotate-3"
        style={
          { "--tape": `var(--${TAPES[index % TAPES.length]})` } as CSSProperties
        }
      />
      <h3 className="hand text-2xl font-normal leading-7 [overflow-wrap:anywhere]">
        {win.text}
      </h3>
      {win.note && (
        <p className="hand mt-1 text-lg leading-6 text-lavender-ink [overflow-wrap:anywhere]">
          {win.note}
        </p>
      )}
      <div className="mt-2 flex flex-wrap items-center justify-between gap-x-3 text-sm text-ink-soft">
        <span>
          <span aria-hidden="true">{win.emoji}</span> {win.category}
        </span>
        <span className="flex items-center gap-1">
          {picking ? (
            <span
              className="flex flex-wrap items-center gap-2 py-1"
              onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) {
                  save(false);
                }
              }}
            >
              <input
                ref={input}
                type="date"
                className="field !w-auto text-base"
                autoFocus
                aria-label={`Date finished: ${win.text}`}
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? `${dateId}-error` : undefined}
                value={draft}
                max={today()}
                onChange={(event) => {
                  setDraft(event.target.value);
                  setError("");
                }}
                onKeyDown={(event) => {
                  if (event.key === "Enter") save(true);
                  if (event.key === "Escape") {
                    close();
                    focusSoon(dateId);
                  }
                }}
              />
              {win.doneDate && (
                <button
                  type="button"
                  className="btn"
                  onClick={() => {
                    close();
                    offerUndo(
                      `Removed the date from “${win.text}”.`,
                      setDoneDate(win.id, ""),
                    );
                    focusSoon(dateId);
                  }}
                >
                  Remove date
                </button>
              )}
              {error && (
                <span
                  id={`${dateId}-error`}
                  role="alert"
                  className="basis-full text-alert"
                >
                  {error}
                </span>
              )}
            </span>
          ) : (
            <button
              id={dateId}
              type="button"
              className="flex min-h-11 items-center gap-1.5 rounded-lg px-2 font-semibold text-lavender-ink hover:underline"
              onClick={() => {
                setDraft(win.doneDate ?? "");
                setPicking(true);
              }}
            >
              {win.doneDate ? formatDate(win.doneDate) : "Add a date"}
              <span className="sr-only">
                {win.doneDate
                  ? `, change date for ${win.text}`
                  : ` for ${win.text}`}
              </span>
              <span className="size-4">
                <Icon name="pen" />
              </span>
            </button>
          )}
        </span>
      </div>
    </li>
  );
}

export default function WinsView() {
  const { categories, profile } = useBoard();
  const wins: Win[] = categories.flatMap((category) =>
    category.goals
      .filter((goal) => goal.done)
      .map((goal) => ({
        ...goal,
        category: category.title,
        emoji: category.emoji,
      })),
  );
  const undated = wins.filter(({ doneDate }) => !doneDate);
  const months = new Map<string, Win[]>();
  for (const win of wins
    .filter(({ doneDate }) => doneDate)
    .sort((a, b) => a.doneDate!.localeCompare(b.doneDate!))) {
    const key = win.doneDate!.slice(0, 7);
    months.set(key, [...(months.get(key) ?? []), win]);
  }

  return (
    <div className="spread">
      <section className="page" aria-labelledby="view-title">
        <ViewTitle>{`Wins of ${BOARD_YEAR}`}</ViewTitle>
        {months.size === 0 && (
          <div className="mx-auto mt-10 max-w-sm text-center">
            <Mascot className="mx-auto w-40" />
            <p className="hand mt-4 text-2xl">
              Your first win goes here. Tick a goal and I’ll tape it in.
            </p>
            <a className="btn mt-4" href={linkTo(profile.id, "goals")}>
              Go to my goals
            </a>
          </div>
        )}
        {months.size > 0 && (
          <ol className="relative mt-8 space-y-10 border-l-[3px] border-dotted border-line pl-6">
            {[...months].map(([key, items]) => {
              const [year, month] = key.split("-").map(Number);
              const name = MONTHS[month! - 1]!;
              return (
                <li key={key} className="relative">
                  <Flower className="absolute -left-[2.45rem] top-0 w-7" />
                  <h2 className="mb-5 text-3xl">
                    <Highlight seed={name}>
                      {year === BOARD_YEAR ? name : `${name} ${year}`}
                    </Highlight>
                  </h2>
                  <ul className="space-y-6">
                    {items.map((win, index) => (
                      <WinCard key={win.id} win={win} index={index} />
                    ))}
                  </ul>
                </li>
              );
            })}
          </ol>
        )}
      </section>

      <section className="page" aria-labelledby="pocket-heading">
        <h2 id="pocket-heading" className="text-3xl">
          Already in my pocket
        </h2>
        <p className="hand mt-2 text-xl text-ink-soft">
          {undated.length
            ? "Done, with no date written down. Add one to move it to the timeline."
            : wins.length
              ? "Every win has a date. Lovely record keeping."
              : "Nothing in here yet."}
        </p>
        <ul className="mt-7 space-y-6">
          {undated.map((win, index) => (
            <WinCard key={win.id} win={win} index={index + 1} />
          ))}
        </ul>
        <div className="page-foot">
          <Sprig className="w-24 rotate-6" />
        </div>
      </section>
    </div>
  );
}
