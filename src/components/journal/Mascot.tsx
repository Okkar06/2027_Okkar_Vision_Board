import { CrownShape, FlowerShape } from "./Doodles";

export type Mood = "idle" | "happy" | "celebrating";

const INK = "#4a2f1c";

/**
 * Dumpling, the journal's puppy: one round caramel shape for head and body, a
 * cream tummy, one floppy ear, one folded ear and a crown of purple flowers.
 */
export function Mascot({
  mood = "idle",
  className,
}: {
  mood?: Mood;
  className?: string;
}) {
  // Only the current face is rendered: the share image can't hide parts by CSS.
  const isIdle = mood === "idle";
  return (
    <div className={className} aria-hidden="true">
      <svg className="pup" data-mood={mood} viewBox="0 0 200 206">
        <ellipse
          cx="100"
          cy="194"
          rx="66"
          ry="7"
          fill="#1d2547"
          opacity=".16"
        />
        <g
          className="pup-body"
          stroke={INK}
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path
            className="pup-tail"
            d="M156 170c18 0 32-12 32-29 0-13-15-17-20-7-3 7 3 12 7 9-1 9-12 12-21 10Z"
            fill="#c98a4b"
          />
          <path
            className="pup-ear-right"
            d="M136 78c4-20 20-31 34-27 9 3 10 13 4 21-6 9-14 18-22 24Z"
            fill="#e3a767"
          />
          {/* The folded tip hangs forward over the ear. */}
          <path
            className="pup-ear-right"
            d="M170 51c12 5 15 20 7 30-8-1-17-6-20-13 6-3 11-9 13-17Z"
            fill="#a9683a"
          />
          <path
            d="M100 60c46 0 74 36 76 78 1 36-28 53-76 53s-77-17-76-53c2-42 30-78 76-78Z"
            fill="#e3a767"
          />
          <path
            d="M100 146c26 0 42 11 43 26 0 12-18 18-43 18s-43-6-43-18c1-15 17-26 43-26Z"
            fill="#fff1d6"
            stroke="none"
          />
          <path
            className="pup-ear-left"
            d="M62 74C40 68 18 84 15 111c-2 20 14 28 25 16 9-10 9-25 22-37Z"
            fill="#a9683a"
          />
          <ellipse
            cx="100"
            cy="132"
            rx="25"
            ry="16"
            fill="#fff1d6"
            stroke="none"
          />
          <g fill="#f4909f" stroke="none" opacity=".75">
            <ellipse cx="59" cy="134" rx="10" ry="6" />
            <ellipse cx="141" cy="134" rx="10" ry="6" />
          </g>

          {isIdle && (
            <g>
              <g className="pup-eyes" stroke="none">
                <ellipse cx="72" cy="117" rx="6.4" ry="8" fill={INK} />
                <ellipse cx="128" cy="117" rx="6.4" ry="8" fill={INK} />
                <circle cx="74.4" cy="113.6" r="2.5" fill="#fff" />
                <circle cx="130.4" cy="113.6" r="2.5" fill="#fff" />
              </g>
              <path d="M92 136c2 4 7 4 8 0 1 4 6 4 8 0" fill="none" />
            </g>
          )}
          {!isIdle && (
            <g>
              <path
                d="M64 119c4-9 13-9 17 0M119 119c4-9 13-9 17 0"
                fill="none"
                strokeWidth="4"
              />
              <path
                d="M90 135c5 3 15 3 20 0 0 9-4 15-10 15s-10-6-10-15Z"
                fill="#8b2f3c"
              />
              <path
                d="M95 146c3-3 7-3 10 0-3 5-7 5-10 0Z"
                fill="#f4909f"
                stroke="none"
              />
            </g>
          )}
          <path
            d="M93 124c4-3 10-3 14 0 1 4-4 8-7 8s-8-4-7-8Z"
            fill={INK}
            stroke="none"
          />

          {isIdle && (
            <path
              d="M74 190c-3-10 3-16 10-16s12 6 10 16M106 190c-2-10 3-16 10-16s13 6 10 16"
              fill="#e3a767"
            />
          )}
          {!isIdle && (
            <path
              d="M40 158c-11-3-17-12-13-19 5-6 14-2 21 7M160 158c11-3 17-12 13-19-5-6-14-2-21 7"
              fill="#e3a767"
            />
          )}

          <path
            d="M56 78c22-24 66-24 88 0"
            fill="none"
            stroke="#58804f"
            strokeWidth="5"
          />
          <path
            d="M66 66c-9-1-13-7-12-11 7-1 12 4 12 11ZM134 66c9-1 13-7 12-11-7-1-12 4-12 11ZM87 58c-3-7 0-12 4-14 4 5 1 11-4 14ZM114 58c3-7 0-12-4-14-4 5-1 11 4 14Z"
            fill="#8fb584"
            strokeWidth="1.6"
          />
          <FlowerShape x={59} y={77} scale={0.72} turn={-24} fill="#cdb8f1" />
          <FlowerShape x={78} y={65} scale={0.86} turn={10} />
          <FlowerShape x={101} y={60} scale={1.05} fill="#a586dd" />
          <FlowerShape x={124} y={65} scale={0.86} turn={-14} />
          <FlowerShape x={143} y={78} scale={0.72} turn={22} fill="#cdb8f1" />
          {mood === "celebrating" && (
            <g>
              <CrownShape x={100} y={33} scale={1.05} />
            </g>
          )}
        </g>
      </svg>
    </div>
  );
}
