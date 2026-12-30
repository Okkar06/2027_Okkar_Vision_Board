import type { ChangeEvent } from "react";

type InkCheckboxProps = {
  id: string;
  checked: boolean;
  /** Draw the tick instead of showing it finished. */
  animate: boolean;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
};

/** A real checkbox underneath, a wobbly pen square on top. */
export function InkCheckbox({
  id,
  checked,
  animate,
  onChange,
}: InkCheckboxProps) {
  return (
    <span className="inkbox">
      <input id={id} type="checkbox" checked={checked} onChange={onChange} />
      <InkBox checked={checked} animate={animate} />
    </span>
  );
}

export function InkBox({
  checked,
  animate = false,
}: {
  checked: boolean;
  animate?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path
        className="inkbox-fill"
        d="M6 7c7-2 13-1 20-1 1 7 0 13 0 20-7 1-13 0-20 0-1-7-1-12 0-19Z"
        fill="var(--paper-raised)"
        stroke="var(--ink)"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M5 8c4-3 9-2 14-2" stroke="var(--ink)" strokeWidth="1.2" />
      {checked && (
        <path
          className={animate ? "draw" : undefined}
          d="M9 16c3 2 5 5 6 8C18 15 23 8 31 2"
          pathLength={1}
          stroke="var(--lavender-ink)"
          strokeWidth="3.8"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
}
