import type { CSSProperties } from "react";
import { linkTo, type View } from "../hooks/useHashRoute";
import { useBoard } from "./BoardContext";
import { Icon, type IconName } from "./journal/Doodles";

export const TABS: {
  view: View;
  label: string;
  icon: IconName;
  tape: string;
}[] = [
  { view: "cover", label: "Cover", icon: "book", tape: "highlight" },
  { view: "goals", label: "Goals", icon: "check", tape: "lavender" },
  { view: "travel", label: "Travel", icon: "plane", tape: "sage" },
  { view: "money", label: "Money", icon: "coin", tape: "highlight" },
  { view: "wins", label: "Wins", icon: "star", tape: "lavender" },
  { view: "reflect", label: "Reflect", icon: "pen", tape: "sage" },
];

export function Tabs({ current }: { current: View }) {
  const { profile } = useBoard();
  return (
    <nav className="tabs" aria-label="Journal pages">
      <ul>
        {TABS.map(({ view, label, icon, tape }) => (
          <li key={view}>
            <a
              className="tab"
              href={linkTo(profile.id, view)}
              aria-current={view === current ? "page" : undefined}
              style={{ "--tab": `var(--tab-${tape})` } as CSSProperties}
            >
              <Icon name={icon} />
              {label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
