import type { Goal } from "../../data/goals";
import { formatDate } from "../../lib/dates";
import type { Trip } from "./trips";

/** Passport stamp. Trips without a map pin get a plain suitcase. */
export function Stamp({ goal, trip }: { goal: Goal; trip?: Trip }) {
  const name = trip?.name ?? goal.text;
  const date = goal.doneDate ? formatDate(goal.doneDate) : "visited";
  const turn = (name.length % 5) * 5 - 12;
  return (
    <svg
      viewBox="0 0 160 160"
      className="stamp-in block w-full"
      role="img"
      aria-label={`${name} stamp, ${date}`}
      style={{ color: trip?.tone ?? "var(--ink)", rotate: `${turn}deg` }}
    >
      <g
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path
          d="M80 8c42-1 72 30 72 71s-31 73-72 73S8 121 8 80 39 9 80 8Z"
          strokeWidth="4"
          strokeDasharray="90 3 140 5"
        />
        <path
          d="M80 17c36 0 63 27 63 63s-27 63-63 63-63-27-63-63 27-63 63-63Z"
          strokeWidth="1.8"
        />
        <g transform="translate(80 50)" strokeWidth="2.8">
          <path
            d={trip?.art ?? "M-22-8h44v30h-44ZM-8-8v-8H8v8M-12-8v30M12-8v30"}
          />
        </g>
      </g>
      <g className="title" fill="currentColor" textAnchor="middle">
        <text
          x="80"
          y="104"
          fontSize="26"
          textLength={name.length > 9 ? 112 : undefined}
          lengthAdjust="spacingAndGlyphs"
        >
          {name.length > 18 ? `${name.slice(0, 17)}…` : name}
        </text>
        <text x="80" y="125" fontSize="17">
          {date}
        </text>
      </g>
    </svg>
  );
}
