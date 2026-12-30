import { FlowerShape } from "../journal/Doodles";

/** A jam jar that fills with sage-green savings. */
export function SavingsJar({ share }: { share: number }) {
  const top = 150 - share * 104;
  return (
    <svg
      viewBox="0 0 220 170"
      className="mx-auto my-2 block h-44"
      aria-hidden="true"
    >
      <defs>
        <clipPath id="jar">
          <path d="M66 42c-9 8-13 18-13 30v66c0 12 6 18 18 18h78c12 0 18-6 18-18V72c0-12-4-22-13-30Z" />
        </clipPath>
      </defs>
      <g clipPath="url(#jar)">
        <rect x="50" y="36" width="120" height="124" fill="var(--sea)" />
        {share > 0 && (
          <>
            <path
              d={`M46 ${top}q16-7 32 0t32 0 32 0 32 0v70H46Z`}
              fill="var(--sage)"
            />
            {[0, 1, 2, 3, 4, 5].map((index) => {
              const y = 146 - (index % 3) * 24;
              return (
                y > top + 14 && (
                  <g key={index} stroke="#7a5a16" strokeWidth="1.8">
                    <circle
                      cx={76 + ((index * 41) % 78)}
                      cy={y}
                      r="9"
                      fill="var(--gold)"
                    />
                    <path d={`M${76 + ((index * 41) % 78)} ${y - 4}v8`} />
                  </g>
                )
              );
            })}
          </>
        )}
      </g>
      <g fill="none" stroke="var(--ink)" strokeWidth="3" strokeLinejoin="round">
        <path d="M66 42c-9 8-13 18-13 30v66c0 12 6 18 18 18h78c12 0 18-6 18-18V72c0-12-4-22-13-30Z" />
        <path
          d="M62 24c32-3 64-2 96 0l1 17c-33 3-65 3-98 0Z"
          fill="var(--highlight)"
        />
        <path
          d="M66 76v36"
          strokeWidth="4"
          stroke="#fff"
          opacity=".7"
          strokeLinecap="round"
        />
      </g>
      <FlowerShape x={110} y={22} scale={0.8} />
    </svg>
  );
}

const STONES = 12;

/** Stepping stones from the first payment to the last, with the goal flagged. */
export function LoanTrail({ share, goal }: { share: number; goal: number }) {
  const at = (fraction: number): [number, number] => [
    22 + fraction * 276,
    118 - Math.sin(fraction * Math.PI * 2) * 22,
  ];
  const [flagX, flagY] = at(goal);
  return (
    <svg
      viewBox="0 0 320 170"
      className="mx-auto my-2 block h-44 max-w-full"
      aria-hidden="true"
    >
      <path
        d={`M${Array.from({ length: 40 }, (_, i) =>
          at(i / 39)
            .map((n) => n.toFixed(1))
            .join(" "),
        ).join("L")}`}
        fill="none"
        stroke="var(--line)"
        strokeWidth="3"
        strokeDasharray="2 7"
        strokeLinecap="round"
      />
      {Array.from({ length: STONES }, (_, index) => {
        const [x, y] = at((index + 0.5) / STONES);
        const paid = share >= (index + 1) / STONES - 0.001;
        return (
          <path
            key={index}
            d="M-10 1c0-7 5-9 11-8 6 0 10 3 9 8s-5 7-11 7-9-2-9-7Z"
            transform={`translate(${x} ${y}) rotate(${(index % 3) * 9 - 9})`}
            fill={paid ? "var(--sage)" : "var(--paper)"}
            stroke="var(--ink)"
            strokeWidth="2"
          />
        );
      })}
      <g transform={`translate(${flagX} ${flagY})`} strokeLinejoin="round">
        <path
          d="M0 2v-72"
          stroke="var(--ink)"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d={
            flagX > 240
              ? "M0-70c-14 6-24-3-40 3l5 14-5 13c16-5 26 3 40-3Z"
              : "M0-70c14 6 24-3 40 3l-5 14 5 13c-16-5-26 3-40-3Z"
          }
          fill="var(--highlight)"
          stroke="var(--ink)"
          strokeWidth="2.4"
        />
        <text
          fontWeight="700"
          x={flagX > 240 ? -18 : 18}
          y="-47"
          fontSize="20"
          textAnchor="middle"
          fill="var(--ink)"
        >
          {{ 0.25: "¼", 0.5: "½", 0.75: "¾", 1: "all" }[goal] ??
            `${Math.round(goal * 100)}%`}
        </text>
      </g>
      <FlowerShape x={at(1)[0]} y={at(1)[1] + 34} scale={0.7} turn={15} />
      <FlowerShape x={at(0)[0] + 8} y={at(0)[1] + 32} scale={0.6} />
    </svg>
  );
}
