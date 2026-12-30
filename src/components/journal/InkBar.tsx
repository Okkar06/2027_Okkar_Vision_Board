type InkBarProps = {
  label: string;
  value: number;
  max: number;
  /** Text for screen readers when a percentage isn't enough. */
  valueText?: string;
  className?: string;
};

/** Hand-drawn progress bar, coloured in like a pencil sketch. */
export function InkBar({
  label,
  value,
  max,
  valueText,
  className = "h-4",
}: InkBarProps) {
  const share = max > 0 ? Math.min(1, value / max) : 0;
  const end = 4 + share * 192;
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(share * 100)}
      aria-valuetext={valueText}
      className={className}
    >
      <svg
        viewBox="0 0 200 20"
        preserveAspectRatio="none"
        className="block h-full w-full overflow-visible"
        aria-hidden="true"
      >
        <path
          d="M3 5C50 2 150 4 197 3c2 5 1 9 0 14-60 2-130 0-194 1C1 13 2 9 3 5Z"
          fill="var(--paper-raised)"
        />
        {share > 0 && (
          <path
            d={`M4 5C${end * 0.4} 3 ${end * 0.7} 6 ${end} 4 ${end + 1} 9 ${end - 1} 12 ${end} 17 ${end * 0.6} 16 ${end * 0.3} 18 4 17Z`}
            fill="var(--sage)"
          />
        )}
        <path
          d="M3 5C50 2 150 4 197 3c2 5 1 9 0 14-60 2-130 0-194 1C1 13 2 9 3 5Z"
          fill="none"
          stroke="var(--ink)"
          strokeWidth="1.6"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </div>
  );
}
