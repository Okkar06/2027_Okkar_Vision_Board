import { useEffect, useState } from "react";
import { today } from "../lib/dates";

/** Current date that rolls over when the app is reopened on a new day. */
export function useToday(): Date {
  const [date, setDate] = useState(() => new Date());
  useEffect(() => {
    const refresh = () =>
      setDate((current) => {
        const now = new Date();
        return today(now) === today(current) ? current : now;
      });
    const timer = window.setInterval(refresh, 60_000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);
  return date;
}
