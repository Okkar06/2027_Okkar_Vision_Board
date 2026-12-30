import type { CSSProperties } from "react";

type DoodleProps = { className?: string; style?: CSSProperties };

/** A purple flower drawn around 0,0 for use inside another SVG. */
export function FlowerShape({
  x = 0,
  y = 0,
  scale = 1,
  turn = 0,
  fill = "var(--flower, #b79ce6)",
}: {
  x?: number;
  y?: number;
  scale?: number;
  turn?: number;
  fill?: string;
}) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${scale})`}>
      {[0, 72, 144, 216, 288].map((angle) => (
        <path
          key={angle}
          d="M0-2C-8-7-8-17-1-18 7-19 8-8 0-2Z"
          transform={`rotate(${angle})`}
          fill={fill}
          stroke="#5b4390"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
      ))}
      <circle r="4.2" fill="#f6d77a" stroke="#5b4390" strokeWidth="1.2" />
    </g>
  );
}

export function Flower({ className, style }: DoodleProps) {
  return (
    <svg
      viewBox="-22 -22 44 44"
      className={className}
      style={style}
      aria-hidden="true"
    >
      <FlowerShape />
    </svg>
  );
}

/** A stem of flowers for page corners. */
export function Sprig({ className, style }: DoodleProps) {
  return (
    <svg
      viewBox="0 0 120 150"
      className={className}
      style={style}
      aria-hidden="true"
    >
      <g
        fill="none"
        stroke="var(--sage-ink)"
        strokeWidth="2.4"
        strokeLinecap="round"
      >
        <path d="M58 148C62 112 52 84 64 34" />
        <path d="M59 100c-10-14-20-20-32-24M57 82c12-6 22-14 30-22" />
        <path
          d="M60 122c10-13 22-14 28-10-5 10-16 14-28 10ZM58 112c-13-3-20 2-23 10 9 5 19 1 23-10Z"
          fill="var(--sage)"
        />
      </g>
      <FlowerShape x={65} y={27} scale={1.25} turn={8} />
      <FlowerShape x={24} y={74} scale={0.8} turn={-20} />
      <FlowerShape x={91} y={56} scale={0.9} turn={30} />
    </svg>
  );
}

export function CrownShape({ x = 0, y = 0, scale = 1, turn = 0 }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${scale})`}>
      <path
        d="M-18 10c-2-9-4-17-5-24 5 4 8 8 11 11 4-6 8-12 11-19 5 7 8 13 12 19 4-4 7-8 12-11-2 8-3 16-5 24-12 3-24 3-36 0Z"
        fill="var(--gold)"
        stroke="#7a5a16"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <circle cx="-1" cy="4" r="2.6" fill="#b79ce6" />
      <circle cx="-11" cy="5" r="1.8" fill="#f3a5bf" />
      <circle cx="10" cy="5" r="1.8" fill="#f3a5bf" />
    </g>
  );
}

export function Crown({ className, style }: DoodleProps) {
  return (
    <svg
      viewBox="-26 -26 52 42"
      className={className}
      style={style}
      aria-hidden="true"
    >
      <CrownShape />
    </svg>
  );
}

export type IconName =
  | "book"
  | "check"
  | "plane"
  | "coin"
  | "star"
  | "pen"
  | "pocket"
  | "up"
  | "down"
  | "bin"
  | "grip"
  | "more"
  | "close";

const ICONS: Record<IconName, string> = {
  book: "M12 6C9 4 6 4 3 5v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1Zm0 0v14",
  check:
    "M4 5c5-1 11 0 15 0 1 5 0 10 0 14-5 1-10 0-15 0-1-5 0-9 0-14Zm4 7 3 3 6-8",
  plane: "M3 11 21 4l-6 16-4-6-8-3Zm8 3 5-6",
  coin: "M12 4c5 0 9 3 9 8s-4 8-9 8-9-3-9-8 4-8 9-8Zm3 5c-2-2-6-1-6 1 0 3 6 1 6 4 0 2-4 3-6 1m3-8v10",
  star: "m12 3 3 6 6 1-5 4 2 7-6-4-6 4 1-7-4-4 6-1 3-6Z",
  pen: "m4 20 1-5L16 4c2 0 4 2 4 4L9 19l-5 1Zm10-14 4 4",
  pocket:
    "M4 5c5-1 11-1 16 0 1 6 0 10-2 13-4 3-8 3-12 0C4 14 3 10 4 5Zm0 4c5 2 11 2 16 0",
  up: "M12 20V5m-6 6 6-6 6 6",
  down: "M12 4v15m-6-6 6 6 6-6",
  bin: "M4 7h16M9 7l1-3h4l1 3M6 7l1 13h10l1-13m-8 4v5m4-5v5",
  grip: "M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01",
  more: "M5 12h.01M12 12h.01M19 12h.01",
  close: "m6 6 12 12M18 6 6 18",
};

export function Icon({ name }: { name: IconName }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={name === "grip" || name === "more" ? 3.2 : 1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={ICONS[name]} />
    </svg>
  );
}

/** The hand-lettered year. Drawn as fat strokes with an ink outline. */
export function YearLettering({ className }: DoodleProps) {
  const digits = [
    ["M8 26C10 4 50 0 51 27 52 48 18 60 9 85c14-5 30 1 44-3", "#f6a9c3", 0, -3],
    ["M31 7C4 8 4 83 29 85 58 86 58 7 31 7Z", "#bfa7ea", 66, 2],
    [
      "M8 26C10 4 50 0 51 27 52 48 18 60 9 85c14-5 30 1 44-3",
      "#a9cba0",
      132,
      1,
    ],
    ["M8 12c15 2 29 1 44-2C40 34 29 58 26 87", "#f6a9c3", 196, -2],
  ] as const;
  return (
    <svg
      viewBox="-14 -36 284 142"
      className={className}
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {digits.map(([path, color, x, turn]) => (
        <g key={x} transform={`translate(${x}) rotate(${turn} 30 45)`}>
          <path d={path} stroke="var(--ink)" strokeWidth="25" />
          <path d={path} stroke={color} strokeWidth="19" />
          <path
            d={path}
            stroke="#fff"
            strokeWidth="2.6"
            strokeDasharray="22 200"
            strokeDashoffset="-9"
            transform="translate(-3 -4)"
            opacity=".85"
          />
        </g>
      ))}
      <CrownShape x={94} y={-16} scale={0.82} turn={-9} />
      <FlowerShape x={248} y={80} scale={0.85} />
      <FlowerShape x={262} y={62} scale={0.55} turn={20} fill="#f6bcd0" />
    </svg>
  );
}
