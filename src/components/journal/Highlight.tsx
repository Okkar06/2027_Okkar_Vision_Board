import type { ReactNode } from "react";

const SWIPES = [
  "M2 9C30 3 88 6 139 4c24-1 46-2 58 2 3 8-1 17 1 26-34 5-81 1-120 4-29 2-55 3-75-1C1 27 5 18 2 9Z",
  "M4 6c40 3 74-3 118 0 28 2 55-3 75 3 2 9-2 14 0 22-28 7-62 2-98 5-36 2-70 3-97-2C5 26 0 15 4 6Z",
  "M1 12C40 4 84 9 126 5c27-3 51 0 71 0-2 10 3 18 0 27-41 3-76 0-114 3-31 2-59 0-80 1C5 27-1 21 1 12Z",
  "M3 7c26-4 61 1 96-1 38-2 70-4 99 3-3 8 1 16-2 24-24 2-58-1-91 2-37 3-73 1-103 0C3 25-1 16 3 7Z",
];

/** Text with a highlighter swipe behind it. `seed` picks a stable shape. */
export function Highlight({
  children,
  seed = "",
}: {
  children: ReactNode;
  seed?: string;
}) {
  const hash = [...seed].reduce((sum, char) => sum + char.charCodeAt(0), 0);
  return (
    <span className="swipe">
      <svg viewBox="0 0 200 40" preserveAspectRatio="none" aria-hidden="true">
        <path d={SWIPES[hash % SWIPES.length]} fill="currentColor" />
        <path
          d="M8 30c50-5 120 3 184-3"
          fill="none"
          stroke="var(--highlight-deep)"
          strokeWidth="3"
          opacity=".45"
        />
      </svg>
      {children}
    </span>
  );
}
