import { MONTHS, yearProgress } from "../lib/dates";
import { FlowerShape, YearLettering } from "./journal/Doodles";

const CENTER = 200;
const RADIUS = 158;

function pointAt(fraction: number, radius: number): [number, number] {
  const angle = (fraction - 0.25) * Math.PI * 2;
  return [
    Math.round((CENTER + Math.cos(angle) * radius) * 10) / 10,
    Math.round((CENTER + Math.sin(angle) * radius) * 10) / 10,
  ];
}

/** Traces the circle with a slight hand wobble. */
function arc(fraction: number): string {
  const steps = Math.max(2, Math.ceil(fraction * 90));
  return Array.from({ length: steps + 1 }, (_, index) => {
    const at = (index / steps) * fraction;
    const wobble =
      Math.sin(at * Math.PI * 10) * 1.6 + Math.sin(at * Math.PI * 6) * 1.2;
    return `${index ? "L" : "M"}${pointAt(at, RADIUS + wobble).join(" ")}`;
  }).join("");
}

export function yearLabel(date: Date): string {
  const { daysUntilStart, day, total, daysLeft, isOver } = yearProgress(date);
  if (daysUntilStart > 0) {
    return `${daysUntilStart} ${daysUntilStart === 1 ? "day" : "days"} to go`;
  }
  if (isOver) return "What a year";
  if (daysLeft === 0) return `Day ${day}, the last one`;
  return `Day ${day} of ${total}`;
}

export function YearRing({ date }: { date: Date }) {
  const { fraction } = yearProgress(date);
  const [x, y] = pointAt(fraction, RADIUS);

  return (
    <div className="relative">
      <svg viewBox="0 0 400 400" className="block w-full" aria-hidden="true">
        <g fill="none" strokeLinecap="round">
          <path d={arc(1)} stroke="var(--line)" strokeWidth="13" />
          <path d={arc(1)} stroke="var(--paper-raised)" strokeWidth="9" />
          {fraction > 0 && (
            <path
              className="draw"
              style={{ "--time": "900ms" } as React.CSSProperties}
              pathLength={1}
              d={arc(fraction)}
              stroke="var(--sage)"
              strokeWidth="13"
            />
          )}
          {MONTHS.map((month, index) => {
            const [x1, y1] = pointAt(index / 12, RADIUS - 12);
            const [x2, y2] = pointAt(index / 12, RADIUS + 11);
            return (
              <path
                key={month}
                d={`M${x1} ${y1}L${x2} ${y2}`}
                stroke="var(--ink)"
                strokeWidth="2"
              />
            );
          })}
        </g>
        <g className="hand" fill="var(--ink-soft)" fontSize="19">
          {MONTHS.map((month, index) => {
            const [labelX, labelY] = pointAt((index + 0.5) / 12, RADIUS + 28);
            return (
              <text key={month} x={labelX} y={labelY + 6} textAnchor="middle">
                {month.slice(0, 3)}
              </text>
            );
          })}
        </g>
        <FlowerShape x={x} y={y} scale={0.95} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <YearLettering className="w-[58%]" />
        <p className="title mt-1 text-2xl sm:text-3xl">{yearLabel(date)}</p>
      </div>
    </div>
  );
}
