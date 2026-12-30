import { useEffect, useState } from "react";

export const VIEWS = [
  "cover",
  "goals",
  "travel",
  "money",
  "wins",
  "reflect",
] as const;

export type View = (typeof VIEWS)[number];

let navigated = false;

/** True once the user has moved between pages, not on the first load. */
export const hasNavigated = () => navigated;

function decode(text: string | undefined): string | undefined {
  try {
    return text && decodeURIComponent(text);
  } catch {
    return undefined;
  }
}

function readHash(): { view: View; section?: string } {
  const [view, section] = window.location.hash.replace(/^#\/?/, "").split("/");
  return VIEWS.includes(view as View)
    ? { view: view as View, section: decode(section) }
    : { view: "cover" };
}

/** Hash links keep refresh and the back button working on GitHub Pages. */
export function useHashRoute() {
  const [route, setRoute] = useState(readHash);
  useEffect(() => {
    const handleChange = () => {
      navigated = true;
      setRoute(readHash());
    };
    window.addEventListener("hashchange", handleChange);
    return () => window.removeEventListener("hashchange", handleChange);
  }, []);
  return route;
}
