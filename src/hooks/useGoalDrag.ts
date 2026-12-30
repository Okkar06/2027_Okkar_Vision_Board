import { useCallback, useEffect, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";

const EDGE = 110;

/**
 * Pointer dragging for goals in edit mode. Lists carry `data-goals` with their
 * category ID and rows carry `data-goal`. The list scrolls near screen edges.
 */
export function useGoalDrag(
  onMove: (goalId: string, categoryId: string, index: number) => void,
) {
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const stop = useRef<(() => void) | null>(null);

  useEffect(() => () => stop.current?.(), []);

  const startDrag = useCallback(
    (goalId: string, start: ReactPointerEvent) => {
      if (start.button !== 0 || stop.current) return;
      start.preventDefault();
      const { pointerId } = start;
      let x = start.clientX;
      let y = start.clientY;
      let frame = 0;
      setDraggingId(goalId);

      function place() {
        const under = document.elementFromPoint(x, y);
        const row = under?.closest<HTMLElement>("[data-goal]");
        const list = under?.closest<HTMLElement>("[data-goals]");
        if (!list || row?.dataset.goal === goalId) return;
        const others = [
          ...list.querySelectorAll<HTMLElement>("[data-goal]"),
        ].filter((item) => item.dataset.goal !== goalId);
        let index = others.length;
        if (row) {
          const box = row.getBoundingClientRect();
          index = others.indexOf(row) + (y > box.top + box.height / 2 ? 1 : 0);
        }
        onMove(goalId, list.dataset.goals!, index);
      }

      function scroll() {
        const speed = y < EDGE ? -9 : y > window.innerHeight - EDGE ? 9 : 0;
        if (speed) {
          window.scrollBy(0, speed);
          place();
        }
        frame = requestAnimationFrame(scroll);
      }

      function handleMove(event: PointerEvent) {
        if (event.pointerId !== pointerId) return;
        x = event.clientX;
        y = event.clientY;
        place();
      }

      function handleEnd(event: PointerEvent) {
        if (event.pointerId === pointerId) stop.current?.();
      }

      stop.current = () => {
        cancelAnimationFrame(frame);
        window.removeEventListener("pointermove", handleMove);
        window.removeEventListener("pointerup", handleEnd);
        window.removeEventListener("pointercancel", handleEnd);
        stop.current = null;
        setDraggingId(null);
      };
      window.addEventListener("pointermove", handleMove);
      window.addEventListener("pointerup", handleEnd);
      window.addEventListener("pointercancel", handleEnd);
      frame = requestAnimationFrame(scroll);
    },
    [onMove],
  );

  return { draggingId, startDrag };
}
