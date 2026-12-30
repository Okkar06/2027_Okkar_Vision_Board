import { useEffect, useState } from "react";
import { myatThiri, PROFILES, type Profile } from "../data/profiles";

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

export function markNavigated() {
  navigated = true;
}

function decode(text: string | undefined): string | undefined {
  try {
    return text && decodeURIComponent(text);
  } catch {
    return undefined;
  }
}

type Route = {
  /** Missing on the first page, where a person is chosen. */
  profile?: Profile;
  view: View;
  section?: string;
};

export function linkTo(profileId: string, view: View, section?: string) {
  const end = section ? `/${encodeURIComponent(section)}` : "";
  return `#/${profileId}/${view}${end}`;
}

function readHash(): Route {
  const parts = window.location.hash.replace(/^#\/?/, "").split("/");
  const isView = (part?: string): part is View => VIEWS.includes(part as View);
  const [first] = parts;
  // Links made before there were two journals start with the view.
  const profile = isView(first)
    ? myatThiri
    : PROFILES.find(({ id }) => id === first);
  const [view, section] = isView(first) ? parts : parts.slice(1);
  return isView(view)
    ? { profile, view, section: decode(section) }
    : { profile, view: "cover" };
}

/** Hash links keep refresh and the back button working on GitHub Pages. */
export function useHashRoute() {
  const [route, setRoute] = useState(readHash);
  useEffect(() => {
    const handleChange = () => {
      markNavigated();
      setRoute(readHash());
    };
    window.addEventListener("hashchange", handleChange);
    return () => window.removeEventListener("hashchange", handleChange);
  }, []);
  return route;
}
