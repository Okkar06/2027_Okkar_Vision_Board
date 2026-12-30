import { useCallback, useEffect, useState } from "react";

// index.html reads the same key before first paint. Keep the two in step.
export const THEME_KEY = "vb2027:theme";
export type Theme = "system" | "day" | "night";

const PAGE_COLOR = { day: "#e6d9c3", night: "#121831" };

function readTheme(): Theme {
  try {
    const stored = window.localStorage.getItem(THEME_KEY);
    return stored === "day" || stored === "night" ? stored : "system";
  } catch {
    return "system";
  }
}

export function useTheme() {
  const [theme, setThemeState] = useState<Theme>(readTheme);

  useEffect(() => {
    const query = window.matchMedia?.("(prefers-color-scheme: dark)");
    const apply = () => {
      const shown =
        theme === "system" ? (query?.matches ? "night" : "day") : theme;
      document.documentElement.dataset.theme = shown;
      document
        .querySelector('meta[name="theme-color"]')
        ?.setAttribute("content", PAGE_COLOR[shown]);
    };
    apply();
    query?.addEventListener("change", apply);
    return () => query?.removeEventListener("change", apply);
  }, [theme]);

  const setTheme = useCallback((next: Theme) => {
    setThemeState(next);
    try {
      window.localStorage.setItem(THEME_KEY, next);
    } catch {
      // The choice still applies until the page closes.
    }
  }, []);

  return { theme, setTheme };
}
