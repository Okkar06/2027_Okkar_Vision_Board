import {
  forwardRef,
  lazy,
  Suspense,
  useImperativeHandle,
  useRef,
  useState,
  type ChangeEvent,
} from "react";
import type { Theme } from "../hooks/useTheme";
import { exportBoard } from "../lib/files";
import { focusSoon } from "../lib/focus";
import type { BoardState } from "../state/schema";
import { useBoard } from "./BoardContext";
import { Icon } from "./journal/Doodles";

const SharePanel = lazy(() => import("./share/SharePanel"));

const THEMES: { value: Theme; label: string }[] = [
  { value: "system", label: "Match device" },
  { value: "day", label: "Day" },
  { value: "night", label: "Night" },
];

type BackPocketProps = {
  theme: Theme;
  onThemeChange: (theme: Theme) => void;
  still: boolean;
  onStillChange: (still: boolean) => void;
};

export type BackPocketHandle = { open: () => void };

export const BackPocket = forwardRef<BackPocketHandle, BackPocketProps>(
  function BackPocket({ theme, onThemeChange, still, onStillChange }, ref) {
    const board = useBoard();
    const dialog = useRef<HTMLDialogElement>(null);
    const [error, setError] = useState("");
    const [resetting, setResetting] = useState(false);
    const [sharing, setSharing] = useState(false);

    useImperativeHandle(ref, () => ({
      open: () => dialog.current?.showModal(),
    }));

    const close = () => dialog.current?.close();

    /** The dialog blocks the page behind it, so close before showing Undo. */
    function finish(message: string, previous: BoardState) {
      close();
      board.offerUndo(message, previous);
    }

    async function handleImport(event: ChangeEvent<HTMLInputElement>) {
      const file = event.target.files?.[0];
      event.target.value = "";
      if (!file) return;
      setError("");
      try {
        finish("Backup imported.", board.importProgress(await file.text()));
      } catch (problem) {
        setError(
          problem instanceof Error
            ? problem.message
            : "This file couldn’t be read.",
        );
      }
    }

    return (
      <dialog
        ref={dialog}
        className="pocket"
        aria-labelledby="pocket-title"
        onClose={() => {
          setError("");
          setResetting(false);
          setSharing(false);
        }}
        onClick={(event) => {
          if (event.target === dialog.current) close();
        }}
      >
        <div className="space-y-6 p-5">
          <div className="flex items-center justify-between">
            <h2 id="pocket-title" className="text-3xl">
              Back pocket
            </h2>
            <button
              type="button"
              className="icon-btn"
              aria-label="Close back pocket"
              onClick={close}
            >
              <Icon name="close" />
            </button>
          </div>

          <fieldset>
            <legend className="mb-2 font-semibold">Paper</legend>
            <div className="grid grid-cols-3 gap-2">
              {THEMES.map(({ value, label }) => (
                <label
                  key={value}
                  className="btn px-2 text-center text-sm has-[:checked]:border-ink has-[:checked]:bg-lavender-soft has-[:focus-visible]:outline has-[:focus-visible]:outline-[3px] has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-lavender-ink"
                >
                  <input
                    className="sr-only"
                    type="radio"
                    name="theme"
                    value={value}
                    checked={theme === value}
                    onChange={() => onThemeChange(value)}
                  />
                  {label}
                </label>
              ))}
            </div>
            <label className="mt-3 flex min-h-11 cursor-pointer items-center gap-3">
              <input
                type="checkbox"
                className="size-5 accent-lavender-ink"
                checked={!still}
                onChange={(event) => onStillChange(!event.target.checked)}
              />
              Let the puppy wiggle
            </label>
          </fieldset>

          <section aria-labelledby="share-title">
            <h3
              id="share-title"
              className="mb-1 font-sans text-base [text-shadow:none]"
            >
              Share image
            </h3>
            <p className="mb-2 text-sm text-ink-soft">
              Your goals and ticks as a picture. Money, notes and reflections
              are left out.
            </p>
            {sharing ? (
              <Suspense fallback={<p role="status">Opening…</p>}>
                <SharePanel />
              </Suspense>
            ) : (
              <button
                type="button"
                className="btn w-full"
                onClick={() => setSharing(true)}
              >
                Make image
              </button>
            )}
          </section>

          <section aria-labelledby="backup-title">
            <h3
              id="backup-title"
              className="mb-1 font-sans text-base [text-shadow:none]"
            >
              Backup
            </h3>
            <p className="mb-2 text-sm text-ink-soft">
              Everything is saved in this browser only. Export a copy to move it
              or keep it safe.
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                className="btn"
                onClick={() =>
                  exportBoard(board.exportProgress(), board.profile.id)
                }
              >
                Export
              </button>
              <label className="btn has-[:focus-visible]:outline has-[:focus-visible]:outline-[3px] has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-lavender-ink">
                Import
                <input
                  className="sr-only"
                  type="file"
                  accept="application/json,.json"
                  aria-label="Import a backup file"
                  onChange={handleImport}
                />
              </label>
            </div>
            {error && (
              <p role="alert" className="mt-2 text-sm text-alert">
                {error}
              </p>
            )}
          </section>

          <section aria-labelledby="reset-title">
            <h3
              id="reset-title"
              className="mb-2 font-sans text-base [text-shadow:none]"
            >
              Start over
            </h3>
            {resetting ? (
              <div className="space-y-2">
                <button
                  type="button"
                  className="btn btn-danger h-auto w-full flex-col gap-0"
                  autoFocus
                  onClick={() =>
                    finish("Progress reset.", board.resetProgress())
                  }
                >
                  Reset progress
                  <span className="text-sm font-normal text-ink-soft">
                    Clears ticks, dates and goal notes
                  </span>
                </button>
                <button
                  type="button"
                  className="btn btn-danger h-auto w-full flex-col gap-0"
                  onClick={() =>
                    finish("Board reset.", board.resetEverything())
                  }
                >
                  Reset everything
                  <span className="text-sm font-normal text-ink-soft">
                    Also clears your edits, money and reflections
                  </span>
                </button>
                <button
                  type="button"
                  className="btn w-full"
                  onClick={() => {
                    setResetting(false);
                    focusSoon("reset-open");
                  }}
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                id="reset-open"
                type="button"
                className="btn w-full"
                onClick={() => setResetting(true)}
              >
                Reset…
              </button>
            )}
          </section>
        </div>
      </dialog>
    );
  },
);
