import type { Category } from "../../data/goals";
import { countGoals } from "../../state/resolve";
import { Sprig, YearLettering } from "../journal/Doodles";
import { Highlight } from "../journal/Highlight";
import { InkBar } from "../journal/InkBar";
import { InkBox } from "../journal/InkCheckbox";
import { Mascot } from "../journal/Mascot";

export const POSTER_WIDTH = 1080;

/** The board as a picture. Never add money, notes or reflections here. */
export function Poster({ categories }: { categories: Category[] }) {
  const { done, total, percent } = countGoals(categories);
  return (
    <div
      className="relative p-16 text-ink"
      style={{
        width: POSTER_WIDTH,
        backgroundColor: "var(--paper)",
        backgroundImage:
          "radial-gradient(circle at center, var(--dot) 1.6px, transparent 2.2px)",
        backgroundSize: "30px 30px",
      }}
    >
      <div className="flex items-end justify-between">
        <div>
          <p className="title text-4xl">My vision board</p>
          <YearLettering className="w-[30rem]" />
        </div>
        <Sprig className="absolute right-12 top-10 w-24 rotate-12" />
        <Mascot
          className="w-52"
          mood={percent === 100 ? "celebrating" : "idle"}
        />
      </div>
      <div className="mt-8 flex items-center gap-6">
        <p className="title text-6xl">{percent}%</p>
        <InkBar
          className="h-7 flex-1"
          label="Overall progress"
          value={done}
          max={total}
        />
        <p className="hand text-3xl">
          {done} of {total} done
        </p>
      </div>
      <div className="mt-12 columns-2 gap-14">
        {categories.map((category) => (
          <section key={category.id} className="mb-10 break-inside-avoid">
            <p className="title mb-3 text-4xl">
              <Highlight seed={category.id}>
                {category.emoji} {category.title}
              </Highlight>
            </p>
            <ul>
              {category.goals.map((goal) => (
                <li key={goal.id} className="flex gap-3 py-1">
                  <span className="size-8 shrink-0">
                    <InkBox checked={goal.done} />
                  </span>
                  <span
                    className={`hand text-[1.7rem] leading-9 [overflow-wrap:anywhere] ${goal.done ? "line-through decoration-lavender-ink decoration-[3px]" : ""}`}
                  >
                    {goal.text}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
