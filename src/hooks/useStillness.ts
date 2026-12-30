import { useEffect, useState } from "react";

const STILL_KEY = "vb2027:still";

/** Lets the user stop the mascot's idle movement. */
export function useStillness() {
  const [still, setStill] = useState(() => {
    try {
      return window.localStorage.getItem(STILL_KEY) === "yes";
    } catch {
      return false;
    }
  });

  useEffect(() => {
    document.documentElement.toggleAttribute("data-still", still);
    try {
      if (still) window.localStorage.setItem(STILL_KEY, "yes");
      else window.localStorage.removeItem(STILL_KEY);
    } catch {
      // The choice still applies until the page closes.
    }
  }, [still]);

  return { still, setStill };
}
