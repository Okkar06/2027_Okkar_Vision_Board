import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { BackPocket, type BackPocketHandle } from "./components/BackPocket";
import {
  BoardContext,
  type BoardContextValue,
} from "./components/BoardContext";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { Flower, Icon } from "./components/journal/Doodles";
import { Mascot, type Mood } from "./components/journal/Mascot";
import { Tabs, TABS } from "./components/Tabs";
import type { Profile } from "./data/profiles";
import { useGoals } from "./hooks/useGoals";
import { hasNavigated, type View } from "./hooks/useHashRoute";
import type { Theme } from "./hooks/useTheme";
import { today } from "./lib/dates";
import { downloadFile, exportBoard } from "./lib/files";
import { scatterPetals } from "./lib/petals";
import type { BoardState } from "./state/schema";
import CoverView from "./views/CoverView";

const GoalsView = lazy(() => import("./views/GoalsView"));
const TravelView = lazy(() => import("./views/TravelView"));
const MoneyView = lazy(() => import("./views/MoneyView"));
const WinsView = lazy(() => import("./views/WinsView"));
const ReflectView = lazy(() => import("./views/ReflectView"));

function ToastDismiss({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label="Dismiss"
      className="grid place-items-center"
      onClick={onClick}
    >
      <span className="block size-5">
        <Icon name="close" />
      </span>
    </button>
  );
}

const MOOD_MS = { happy: 2400, celebrating: 5200 };

type JournalProps = {
  profile: Profile;
  view: View;
  section?: string;
  /** App-wide message to show with the journal's own. */
  notice: ReactNode;
  theme: Theme;
  setTheme: (theme: Theme) => void;
  still: boolean;
  setStill: (still: boolean) => void;
};

/** One person's open notebook. */
export function Journal({
  profile,
  view,
  section,
  notice,
  theme,
  setTheme,
  still,
  setStill,
}: JournalProps) {
  const goals = useGoals(profile);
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

  useEffect(() => {
    const label = TABS.find((tab) => tab.view === view)!.label;
    document.title = `${label} · ${profile.name}’s 2027`;
    if (hasNavigated() && !section) window.scrollTo(0, 0);
  }, [view, section, profile]);

  const offerUndo = useCallback(
    (text: string, previous: BoardState) => {
      setUndo({ text, previous, after: latestBoard() });
      announce(`${text} Press Control Z to undo.`);
    },
    [latestBoard, announce],
  );

  const context = useMemo<BoardContextValue>(
    () => ({
      ...goals,
      announce,
      offerUndo,
      toggleGoal(goalId, origin) {
        const result = toggleGoal(goalId);
        if (!result) return;
        const { goal, category, categoryComplete } = result;
        if (!goal.done) {
          announce(`${goal.text}, not done.`);
          setMood(({ id }) => ({ id, name: "idle" }));
          // Ticking it again would stamp today, so offer the old date back.
          const lostDate = result.previous.progress[goalId]?.doneDate;
          if (lostDate && lostDate !== today()) {
            offerUndo(`Unticked “${goal.text}”.`, result.previous);
          }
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
    }),
    [goals, toggleGoal, offerUndo, announce],
  );

  const showUndo = undo !== null && undo.after === board;

  const acceptUndo = useCallback(() => {
    if (!undo) return;
    restore(undo.previous);
    setUndo(null);
    announce("Undone.");
  }, [undo, restore, announce]);

  useEffect(() => {
    if (!showUndo) return;
    function handleKey(event: KeyboardEvent) {
      const isUndo =
        (event.ctrlKey || event.metaKey) &&
        !event.shiftKey &&
        event.key.toLowerCase() === "z";
      // Inside a text field the browser's own undo comes first.
      const isTyping = (event.target as Element).matches(
        'input:not([type="checkbox"], [type="radio"]), textarea',
      );
      if (!isUndo || isTyping) return;
      event.preventDefault();
      acceptUndo();
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [showUndo, acceptUndo]);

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
          <a href="#/" className="flex min-h-11 min-w-0 items-center gap-2">
            <Flower className="w-7 shrink-0" />
            <span className="min-w-0 leading-tight">
              <span className="title block text-xl leading-6 min-[360px]:text-2xl">
                {profile.name}
              </span>
              <span className="block text-sm font-semibold underline underline-offset-2">
                Switch journal
              </span>
            </span>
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
        {/* Before the page, so keyboard users reach it from the top. Pressing
            a button here must not blur a field and save its draft first. */}
        <div className="toasts" onMouseDown={(event) => event.preventDefault()}>
          {notice}
          {goals.unreadable !== null && (
            <div className="toast turn-in" role="alert">
              <p>
                Your saved journal couldn’t be read, so this is a fresh one. A
                copy of the old data is kept.
              </p>
              <button
                type="button"
                onClick={() =>
                  downloadFile(
                    new Blob([goals.unreadable ?? ""]),
                    "vision-board-2027-old-data.json",
                  )
                }
              >
                Download
              </button>
              <ToastDismiss onClick={goals.dismissUnreadable} />
            </div>
          )}
          {goals.saveFailed && (
            <div className="toast turn-in" role="alert">
              <p>Your last change couldn’t be saved in this browser.</p>
              <button
                type="button"
                onClick={() => exportBoard(goals.exportProgress(), profile.id)}
              >
                Export
              </button>
            </div>
          )}
          {showUndo && (
            <div className="toast turn-in">
              <p>{undo.text}</p>
              <button
                type="button"
                onClick={() => {
                  acceptUndo();
                  document
                    .getElementById("main")
                    ?.focus({ preventScroll: true });
                }}
              >
                Undo
              </button>
              <ToastDismiss
                onClick={() => {
                  setUndo(null);
                  document
                    .getElementById("main")
                    ?.focus({ preventScroll: true });
                }}
              />
            </div>
          )}
        </div>
        <main id="main" tabIndex={-1} className="notebook">
          <ErrorBoundary key={view}>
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
          </ErrorBoundary>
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

      <div role="status" className="sr-only">
        <p key={message.id}>{message.text}</p>
      </div>
      <BackPocket
        ref={pocket}
        theme={theme}
        onThemeChange={setTheme}
        still={still}
        onStillChange={setStill}
      />
    </BoardContext.Provider>
  );
}
