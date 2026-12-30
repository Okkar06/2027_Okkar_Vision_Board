import { useBoard } from "../components/BoardContext";
import { Sprig } from "../components/journal/Doodles";
import { Highlight } from "../components/journal/Highlight";
import { ViewTitle } from "../components/ViewTitle";
import { useToday } from "../hooks/useToday";
import { BOARD_YEAR, MONTHS } from "../lib/dates";
import { LIMITS } from "../state/schema";

function MonthNote({ index, isNow }: { index: number; isNow: boolean }) {
  const { board, setReflection } = useBoard();
  const key = String(index + 1).padStart(2, "0");
  const value = board.reflections[key] ?? "";
  const left = LIMITS.reflection - value.length;

  return (
    <li className={`card p-3 ${isNow ? "border-lavender-ink" : ""}`}>
      {isNow && (
        <span
          className="washi -top-3 right-5 h-6 w-20 rotate-3"
          aria-hidden="true"
        />
      )}
      <label
        htmlFor={`month-${key}`}
        className="title flex items-baseline justify-between text-2xl"
      >
        {isNow ? (
          <Highlight seed={MONTHS[index]}>{MONTHS[index]}</Highlight>
        ) : (
          MONTHS[index]
        )}
        {isNow && <span className="sr-only"> (this month)</span>}
      </label>
      <textarea
        id={`month-${key}`}
        className="hand mt-1 block w-full resize-y rounded-lg px-1.5 text-xl leading-7"
        rows={3}
        maxLength={LIMITS.reflection}
        placeholder={isNow ? "How is this month going?" : undefined}
        aria-describedby={left <= 60 ? `left-${key}` : undefined}
        value={value}
        onChange={(event) => setReflection(key, event.target.value)}
      />
      {left <= 60 && (
        <p id={`left-${key}`} className="text-right text-sm text-ink-soft">
          {left} characters left
        </p>
      )}
    </li>
  );
}

export default function ReflectView() {
  const date = useToday();
  const current = date.getFullYear() === BOARD_YEAR ? date.getMonth() : -1;
  const half = (from: number) => (
    <ul className="grid gap-5">
      {MONTHS.slice(from, from + 6).map((month, offset) => (
        <MonthNote
          key={month}
          index={from + offset}
          isNow={from + offset === current}
        />
      ))}
    </ul>
  );

  return (
    <div className="spread spread-md">
      <div className="page">
        <div className="mb-7 min-[700px]:h-28 lg:h-24">
          <ViewTitle>Month by month</ViewTitle>
          <p className="hand mt-3 text-xl text-ink-soft">
            One short note each. They save as you write.
          </p>
        </div>
        {half(0)}
      </div>
      <div className="page">
        <div className="mb-7 hidden h-28 lg:h-24 justify-end min-[700px]:flex">
          <Sprig className="h-28 -translate-y-4 rotate-12" />
        </div>
        {half(6)}
      </div>
    </div>
  );
}
