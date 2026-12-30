import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { BackPocket, type BackPocketHandle } from "./components/BackPocket";
import {
  BoardContext,
  type BoardContextValue,
} from "./components/BoardContext";
import { Flower, Icon } from "./components/journal/Doodles";
import { Mascot, type Mood } from "./components/journal/Mascot";
import { Tabs, TABS } from "./components/Tabs";
import { UpdatePrompt } from "./components/UpdatePrompt";
import { useGoals } from "./hooks/useGoals";
import { useHashRoute } from "./hooks/useHashRoute";
import { useTheme } from "./hooks/useTheme";
import { scatterPetals } from "./lib/petals";
import type { BoardState } from "./state/schema";
import CoverView from "./views/CoverView";

const GoalsView = lazy(() => import("./views/GoalsView"));
const TravelView = lazy(() => import("./views/TravelView"));
const MoneyView = lazy(() => import("./views/MoneyView"));
const WinsView = lazy(() => import("./views/WinsView"));
const ReflectView = lazy(() => import("./views/ReflectView"));

const MOOD_MS = { happy: 2400, celebrating: 5200 };

export default function App() {
  const goals = useGoals();
  const { view, section } = useHashRoute();
  const { theme, setTheme } = useTheme();
  const pocket = useRef<BackPocketHandle>(null);
  const [message, setMessage] = useState({ id: 0, text: "" });
  const [undo, setUndo] = useState<{
    text: string;
    previous: BoardState;
    /** The board right after the change. Any later change retires the offer. */
    after: BoardState;
  } | null>(null);
  const [mood, setMood] = useState<{ id: number; name: Mood }>({
    id: 0,
    name: "idle",
  });

  const { board, toggleGoal, latestBoard, restore } = goals;

  const announce = useCallback(
    (text: string) => setMessage(({ id }) => ({ id: id + 1, text })),
    [],
  );

  useEffect(() => {
    if (mood.name === "idle") return;
    const timer = window.setTimeout(
      () => setMood(({ id }) => ({ id, name: "idle" })),
      MOOD_MS[mood.name],
    );
    return () => window.clearTimeout(timer);
  }, [mood]);

  const isFirstView = useRef(true);
  useEffect(() => {
    const label = TABS.find((tab) => tab.view === view)!.label;
    document.title =
      view === "cover" ? "2027 vision board" : `${label} · 2027 vision board`;
    if (isFirstView.current) {
      isFirstView.current = false;
      return;
    }
    if (!section) window.scrollTo(0, 0);
  }, [view, section]);

  const context = useMemo<BoardContextValue>(
    () => ({
      ...goals,
      announce,
      toggleGoal(goalId, origin) {
        const result = toggleGoal(goalId);
        if (!result) return;
        const { goal, category, categoryComplete } = result;
        if (!goal.done) {
          announce(`${goal.text}, not done.`);
          setMood(({ id }) => ({ id, name: "idle" }));
          return;
        }
        const left = category.goals.filter((item) => !item.done).length;
        announce(
          categoryComplete
            ? `${goal.text}, done. ${category.title} is complete. Hooray!`
            : `${goal.text}, done. ${left} left in ${category.title}.`,
        );
        scatterPetals(categoryComplete ? "shower" : "burst", origin);
        setMood(({ id }) => ({
          id: id + 1,
          name: categoryComplete ? "celebrating" : "happy",
        }));
      },
      offerUndo(text, previous) {
        setUndo({ text, previous, after: latestBoard() });
        announce(`${text} Undo is available.`);
      },
    }),
    [goals, toggleGoal, latestBoard, announce],
  );

  const showUndo = undo !== null && undo.after === board;

  const page = {
    cover: <CoverView mood={mood.name} />,
    goals: <GoalsView section={section} />,
    travel: <TravelView />,
    money: <MoneyView />,
    wins: <WinsView />,
    reflect: <ReflectView />,
  }[view];

  return (
    <BoardContext.Provider value={context}>
      <a
        href="#main"
        className="btn sr-only fixed left-3 top-3 z-50 focus:not-sr-only focus:fixed"
        onClick={(event) => {
          event.preventDefault();
          document.getElementById("main")?.focus();
        }}
      >
        Skip to page
      </a>
      <div className="app">
        <header className="topbar">
          <a
            href="#/cover"
            className="title flex min-h-11 items-center gap-2 text-2xl"
          >
            <Flower className="w-7" />
            My 2027
          </a>
          <button
            type="button"
            className="btn"
            aria-haspopup="dialog"
            onClick={() => pocket.current?.open()}
          >
            <span className="size-5">
              <Icon name="pocket" />
            </span>
            Back pocket
          </button>
        </header>
        <Tabs current={view} />
        <main id="main" tabIndex={-1} className="notebook">
          {goals.saveFailed && (
            <p role="alert" className="px-5 pt-5 font-semibold text-alert">
              Your last change couldn’t be saved in this browser. Open the back
              pocket and export a backup.
            </p>
          )}
          <Suspense
            fallback={
              <p className="hand p-10 text-xl text-ink-soft">
                Turning the page…
              </p>
            }
          >
            <div key={view} className="turn-in">
              {page}
            </div>
          </Suspense>
        </main>
      </div>

      {view !== "cover" && mood.name !== "idle" && (
        <div
          key={mood.id}
          className="peek"
          style={
            { "--peek-time": `${MOOD_MS[mood.name]}ms` } as React.CSSProperties
          }
        >
          <Mascot mood={mood.name} />
        </div>
      )}

      <div className="toasts">
        <UpdatePrompt />
        {showUndo && (
          <div className="toast turn-in">
            <p>{undo.text}</p>
            <button
              type="button"
              onClick={() => {
                restore(undo.previous);
                setUndo(null);
                announce("Undone.");
                document.getElementById("main")?.focus({ preventScroll: true });
              }}
            >
              Undo
            </button>
            <button
              type="button"
              aria-label="Dismiss"
              className="grid place-items-center"
              onClick={() => {
                setUndo(null);
                document.getElementById("main")?.focus({ preventScroll: true });
              }}
            >
              <span className="block size-5">
                <Icon name="close" />
              </span>
            </button>
          </div>
        )}
      </div>
      <div role="status" className="sr-only">
        <p key={message.id}>{message.text}</p>
      </div>
      <BackPocket ref={pocket} theme={theme} onThemeChange={setTheme} />
    </BoardContext.Provider>
  );
}
