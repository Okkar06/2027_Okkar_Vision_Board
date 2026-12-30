import { FlowerShape } from "../journal/Doodles";
import { COAST } from "./coast";
import type { Trip } from "./trips";

const WAVES = [
  [548, 300],
  [215, 455],
  [70, 500],
  [30, 390],
  [585, 455],
] as const;

export function AsiaMap({ pins }: { pins: { trip: Trip; done: boolean }[] }) {
  const summary = pins
    .map(({ trip, done }) => `${trip.name}, ${done ? "visited" : "not yet"}`)
    .join("; ");

  return (
    <svg
      viewBox="0 0 640 570"
      className="card block w-full overflow-hidden"
      role="img"
      aria-label={`Map of Asia. ${summary || "No trips pinned"}.`}
    >
      <rect width="640" height="570" fill="var(--sea)" />
      <path
        d={COAST}
        fill="none"
        stroke="var(--paper-raised)"
        strokeWidth="11"
        strokeLinejoin="round"
      />
      <path
        d={COAST}
        fill="var(--land)"
        stroke="var(--ink)"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <g
        fill="none"
        stroke="var(--ink-soft)"
        strokeWidth="2"
        strokeLinecap="round"
        opacity=".55"
      >
        {WAVES.map(([x, y]) => (
          <path
            key={x}
            d={`M${x} ${y}q7-8 14 0t14 0 14 0M${x + 10} ${y + 11}q7-7 14 0t14 0`}
          />
        ))}
        {/* Hills and trees, roughly where the mountains are. */}
        <path d="m176 236 13-20 9 12 10-17 16 25m14-14 12-18 14 18m-52-44 10-15 12 15" />
        <path d="M440 90v18m-7-9 7-12 7 12m14-2v16m-7-8 7-11 7 11M300 78v17m-7-9 7-11 7 11" />
      </g>
      <g
        transform="translate(590 60)"
        fill="none"
        stroke="var(--ink)"
        strokeWidth="2"
        strokeLinejoin="round"
      >
        <path d="M0-26 6-5 26 0 6 5 0 26-6 5-26 0-6-5Z" fill="var(--gold)" />
        <text
          className="title"
          y="-31"
          fontSize="20"
          textAnchor="middle"
          fill="var(--ink)"
          stroke="none"
        >
          N
        </text>
      </g>
      {pins.map(({ trip, done }) => (
        <g key={trip.goalId}>
          <text
            className="title"
            x={trip.label.x}
            y={trip.label.y}
            textAnchor={trip.label.anchor}
            fontSize="35"
            fill="var(--ink)"
            stroke="var(--paper-raised)"
            strokeWidth="7"
            strokeLinejoin="round"
            paintOrder="stroke"
          >
            {trip.name}
          </text>
          {done ? (
            <g
              className="stamp-in"
              style={{ transformBox: "fill-box", transformOrigin: "center" }}
            >
              <FlowerShape x={trip.x} y={trip.y - 4} scale={1.5} />
            </g>
          ) : (
            <path
              transform={`translate(${trip.x} ${trip.y})`}
              d="M0 0c-4-13-16-20-15-33C-14-45-7-50 0-50s15 5 15 17C16-20 4-13 0 0Zm0-41c-4 0-7 3-7 7s3 7 7 7 7-3 7-7-3-7-7-7Z"
              fill="var(--highlight-deep)"
              fillRule="evenodd"
              stroke="var(--ink)"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
          )}
        </g>
      ))}
    </svg>
  );
}
