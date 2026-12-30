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

function readHash(): { view: View; section?: string } {
  const [view, section] = window.location.hash.replace(/^#\/?/, "").split("/");
  return VIEWS.includes(view as View)
    ? { view: view as View, section }
    : { view: "cover" };
}

/** Hash links keep refresh and the back button working on GitHub Pages. */
export function useHashRoute() {
  const [route, setRoute] = useState(readHash);
  useEffect(() => {
    const handleChange = () => setRoute(readHash());
    window.addEventListener("hashchange", handleChange);
    return () => window.removeEventListener("hashchange", handleChange);
  }, []);
  return route;
}
