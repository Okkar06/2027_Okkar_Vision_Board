import { useBoard } from "../components/BoardContext";
import { Sprig } from "../components/journal/Doodles";
import { Highlight } from "../components/journal/Highlight";
import { InkBar } from "../components/journal/InkBar";
import { Mascot, type Mood } from "../components/journal/Mascot";
import { useTitleFocus } from "../components/ViewTitle";
import { YearRing } from "../components/YearRing";
import { linkTo } from "../hooks/useHashRoute";
import { useToday } from "../hooks/useToday";
import { countGoals, isComplete } from "../state/resolve";

export default function CoverView({ mood }: { mood: Mood }) {
  const { categories, profile } = useBoard();
  const date = useToday();
  const title = useTitleFocus();
  const { done, total, percent } = countGoals(categories);
  const allDone = total > 0 && done === total;

  return (
    <div className="spread">
      <section className="page flex flex-col" aria-labelledby="view-title">
        <span
          className="washi -left-3 top-5 -rotate-[24deg]"
          style={{ "--tape": "var(--highlight)" } as React.CSSProperties}
        />
        <h1 ref={title} id="view-title" tabIndex={-1} className="sr-only">
          {profile.name}’s 2027 vision board
        </h1>
        <div className="relative mx-auto w-full max-w-[29rem]">
          <YearRing date={date} />
        </div>
        <div className="mx-auto mt-2 w-full max-w-[27rem]">
          <div className="flex items-end justify-between gap-4 pl-1">
            <p className="pb-3">
              <span className="title block text-6xl">{percent}%</span>
              <span className="hand text-xl text-ink-soft">
                {done} of {total} goals done
              </span>
            </p>
            {/* Sits on top of the progress bar. */}
            <Mascot
              mood={allDone && mood === "idle" ? "celebrating" : mood}
              className="-mb-1.5 mr-1 w-36 shrink-0"
            />
          </div>
          <InkBar
            className="h-5"
            label="Overall progress"
            value={done}
            max={total}
            valueText={`${percent}%, ${done} of ${total} goals done`}
          />
        </div>
      </section>

      <section className="page" aria-labelledby="contents-heading">
        <h2 id="contents-heading" className="text-4xl">
          <Highlight seed="contents">Contents</Highlight>
        </h2>
        <ul className="mt-5">
          {categories.map((category) => {
            const completed = category.goals.filter((goal) => goal.done).length;
            return (
              <li key={category.id}>
                <a
                  href={linkTo(profile.id, "goals", category.id)}
                  className="hand group flex min-h-11 items-center gap-2 text-xl"
                >
                  <span aria-hidden="true">{category.emoji}</span>
                  <span className="min-w-0 decoration-highlight-deep decoration-[3px] underline-offset-4 [overflow-wrap:anywhere] group-hover:underline">
                    {category.title}
                  </span>
                  <span
                    aria-hidden="true"
                    className="mx-1 mt-2 min-w-4 flex-1 border-b-[3px] border-dotted border-line"
                  />
                  <span
                    className={isComplete(category) ? "text-sage-ink" : ""}
                    aria-label={`${completed} of ${category.goals.length} done`}
                    role="img"
                  >
                    {isComplete(category)
                      ? "all done"
                      : `${completed}/${category.goals.length}`}
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
        {categories.length === 0 && (
          <p className="hand text-xl text-ink-soft">
            No categories yet. Add one on the{" "}
            <a className="underline" href={linkTo(profile.id, "goals")}>
              Goals page
            </a>
            .
          </p>
        )}
        <div className="page-foot">
          <Sprig className="w-24 rotate-6" />
        </div>
      </section>
    </div>
  );
}
