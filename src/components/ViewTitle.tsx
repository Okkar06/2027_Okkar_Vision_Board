import { useEffect, useRef } from "react";
import { hasNavigated } from "../hooks/useHashRoute";
import { Highlight } from "./journal/Highlight";

/** Moves focus to a page's heading when the user arrives from another page. */
export function useTitleFocus() {
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (hasNavigated()) title.current?.focus({ preventScroll: true });
  }, []);
  return title;
}

export function ViewTitle({ children }: { children: string }) {
  const title = useTitleFocus();
  return (
    <h1
      ref={title}
      id="view-title"
      tabIndex={-1}
      className="text-4xl lg:text-5xl"
    >
      <Highlight seed={children}>{children}</Highlight>
    </h1>
  );
}
