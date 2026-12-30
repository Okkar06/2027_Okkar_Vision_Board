import { Highlight } from "./journal/Highlight";

/** Page heading. App moves focus here after navigation. */
export function ViewTitle({ children }: { children: string }) {
  return (
    <h1 id="view-title" tabIndex={-1} className="text-4xl sm:text-5xl">
      <Highlight seed={children}>{children}</Highlight>
    </h1>
  );
}
