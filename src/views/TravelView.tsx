import { linkTo } from "../hooks/useHashRoute";
import { useBoard } from "../components/BoardContext";
import { GoalItem } from "../components/GoalItem";
import { AsiaMap } from "../components/travel/AsiaMap";
import { Sprig } from "../components/journal/Doodles";
import { Mascot } from "../components/journal/Mascot";
import { Stamp } from "../components/travel/Stamp";
import { TRIPS } from "../components/travel/trips";
import { ViewTitle } from "../components/ViewTitle";

export default function TravelView() {
  const { categories, profile } = useBoard();
  const all = categories.flatMap((category) => category.goals);
  const pinned = TRIPS.flatMap((trip) => {
    const goal = all.find(({ id }) => id === trip.goalId);
    return goal ? [{ trip, goal }] : [];
  });
  const others = (
    categories.find(
      // A category added by hand has its own ID, so its name counts too.
      ({ id, title }) =>
        id === "travel" || title.trim().toLowerCase() === "travel",
    )?.goals ?? []
  ).filter((goal) => !pinned.some((item) => item.goal.id === goal.id));
  const list = [...pinned.map(({ goal }) => goal), ...others];
  const done = list.filter((goal) => goal.done);

  return (
    <div className="spread">
      <section className="page" aria-labelledby="view-title">
        <ViewTitle>Places to go</ViewTitle>
        <div className="relative mt-7">
          <span
            className="washi -top-3 left-1/2 z-10 -ml-14 rotate-2"
            style={{ "--tape": "var(--sage)" } as React.CSSProperties}
          />
          <AsiaMap
            pins={pinned.map(({ trip, goal }) => ({ trip, done: goal.done }))}
          />
        </div>
        <div className="page-foot !justify-start">
          <Mascot className="w-36" />
          <p className="hand mb-16 text-2xl text-ink-soft">
            {done.length === 0
              ? "Where to first?"
              : done.length === list.length
                ? "We went everywhere!"
                : "Where to next?"}
          </p>
        </div>
      </section>

      <section className="page" aria-labelledby="passport-heading">
        <h2 id="passport-heading" className="text-3xl">
          My passport
        </h2>
        <ul className="mt-4">
          {list.map((goal) => (
            <GoalItem key={goal.id} goal={goal} />
          ))}
        </ul>
        {list.length === 0 && (
          <p className="hand text-xl text-ink-soft">
            No trips yet. Add some to a category named Travel on the{" "}
            <a className="underline" href={linkTo(profile.id, "goals")}>
              Goals page
            </a>
            .
          </p>
        )}
        <div className="card mt-6 p-4">
          <h3 className="text-2xl">Stamps</h3>
          {done.length === 0 ? (
            <p className="hand py-8 text-center text-xl text-ink-soft">
              Tick a trip and its stamp lands here.
            </p>
          ) : (
            <ul className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {done.map((goal) => (
                <li key={goal.id}>
                  <Stamp
                    goal={goal}
                    trip={TRIPS.find(({ goalId }) => goalId === goal.id)}
                  />
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="page-foot">
          <Sprig className="w-24 rotate-6" />
        </div>
      </section>
    </div>
  );
}
