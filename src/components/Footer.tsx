import { useState, type ChangeEvent } from "react";
import type { Category } from "../data/goals";

type FooterProps = {
  categories: Category[];
  onImport: (contents: string) => void;
  onReset: () => void;
};

function exportProgress(categories: Category[]) {
  const progress = {
    version: 1,
    categories: categories.map((category) => ({
      id: category.id,
      goals: category.goals.map(({ id, done, note, doneDate }) => ({
        id,
        done,
        ...(note === undefined ? {} : { note }),
        ...(doneDate === undefined ? {} : { doneDate }),
      })),
    })),
  };
  const file = new Blob([JSON.stringify(progress, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = "vision-board-2027-progress.json";
  link.click();
  URL.revokeObjectURL(url);
}

export function Footer({ categories, onImport, onReset }: FooterProps) {
  const [message, setMessage] = useState("");

  async function handleImport(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    try {
      onImport(await file.text());
      setMessage("Progress imported.");
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Unable to import this file.",
      );
    }
  }

  function handleReset() {
    if (window.confirm("Reset all progress and notes to the original goals?")) {
      onReset();
      setMessage("Progress reset.");
    }
  }

  return (
    <footer className="space-y-3 border-t border-stone-200 pt-5">
      <div className="flex flex-wrap items-center gap-3">
        <button
          className="rounded border border-stone-300 px-3 py-2 text-sm hover:bg-stone-100 focus:outline-2 focus:outline-offset-2 focus:outline-stone-500"
          type="button"
          onClick={() => exportProgress(categories)}
        >
          Export progress
        </button>
        <label className="cursor-pointer rounded border border-stone-300 px-3 py-2 text-sm hover:bg-stone-100 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-stone-500">
          Import progress
          <input
            className="sr-only"
            type="file"
            accept="application/json,.json"
            aria-label="Import progress JSON"
            onChange={handleImport}
          />
        </label>
        <button
          className="rounded border border-stone-300 px-3 py-2 text-sm hover:bg-stone-100 focus:outline-2 focus:outline-offset-2 focus:outline-stone-500"
          type="button"
          onClick={handleReset}
        >
          Reset progress
        </button>
      </div>
      <p
        className="min-h-5 text-sm text-stone-600"
        role="status"
        aria-live="polite"
      >
        {message}
      </p>
    </footer>
  );
}
