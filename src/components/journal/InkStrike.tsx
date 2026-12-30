import { useLayoutEffect, useRef, useState, type RefObject } from "react";

type Line = { left: number; right: number; y: number };

/** Finds where each rendered line of text sits inside its box. */
function measureLines(element: HTMLElement): Line[] {
  const range = document.createRange();
  range.selectNodeContents(element);
  if (!range.getClientRects) return [];
  const box = element.parentElement!.getBoundingClientRect();
  const lines: Line[] = [];
  for (const rect of range.getClientRects()) {
    if (rect.width < 1) continue;
    const y = rect.top - box.top + rect.height * 0.55;
    const line = lines.find((item) => Math.abs(item.y - y) < rect.height / 2);
    const left = rect.left - box.left;
    const right = rect.right - box.left;
    if (line) {
      line.left = Math.min(line.left, left);
      line.right = Math.max(line.right, right);
    } else {
      lines.push({ left, right, y });
    }
  }
  return lines;
}

function wobble({ left, right, y }: Line, index: number): string {
  const start = left - 4;
  const width = right - left + 9;
  const lift = index % 2 ? 1.6 : -1.6;
  return `M${start} ${y + lift}C${start + width * 0.3} ${y - 2.4 - lift} ${start + width * 0.6} ${y + 3} ${start + width} ${y - lift}`;
}

/** Pen line through text, one stroke per wrapped line. */
export function InkStrike({
  target,
  animate = false,
}: {
  target: RefObject<HTMLElement | null>;
  animate?: boolean;
}) {
  const [lines, setLines] = useState<Line[]>([]);
  const frame = useRef(0);

  useLayoutEffect(() => {
    const element = target.current;
    if (!element) return;
    const update = () => setLines(measureLines(element));
    update();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame.current);
      frame.current = requestAnimationFrame(update);
    });
    observer.observe(element.parentElement!);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame.current);
    };
  }, [target]);

  return (
    <svg className="strike" aria-hidden="true">
      {lines.map((line, index) => (
        <path
          key={index}
          className={animate ? "draw" : undefined}
          style={
            {
              "--time": "260ms",
              "--wait": `${200 + index * 240}ms`,
            } as React.CSSProperties
          }
          d={wobble(line, index)}
          pathLength={1}
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      ))}
    </svg>
  );
}
