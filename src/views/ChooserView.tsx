import { useEffect, type ReactNode } from "react";
import {
  Crown,
  Flower,
  Sprig,
  YearLettering,
} from "../components/journal/Doodles";
import { Mascot } from "../components/journal/Mascot";
import { useTitleFocus } from "../components/ViewTitle";
import { PROFILES } from "../data/profiles";
import { linkTo } from "../hooks/useHashRoute";

const COVERS = [
  { color: "var(--tab-sage)", tape: "var(--gold)" },
  { color: "var(--tab-lavender)", tape: "var(--highlight)" },
];

/** The first page: two closed notebooks, one for each person. */
export default function ChooserView({ notice }: { notice: ReactNode }) {
  const title = useTitleFocus();

  useEffect(() => {
    document.title = "2027 vision board";
    window.scrollTo(0, 0);
  }, []);

  return (
    <main className="chooser">
      <YearLettering className="mx-auto w-52 sm:w-64" />
      <h1 ref={title} tabIndex={-1} className="mt-3 text-4xl sm:text-5xl">
        Whose journal?
      </h1>
      <ul className="mt-8 grid w-full max-w-2xl grid-cols-2 gap-4 sm:gap-12">
        {PROFILES.map(({ id, name }, index) => {
          const cover = COVERS[index % COVERS.length]!;
          return (
            <li key={id}>
              <a
                href={linkTo(id, "cover")}
                className="book"
                style={
                  {
                    "--cover": cover.color,
                    "--tape": cover.tape,
                    "--tilt": index % 2 ? "2deg" : "-2deg",
                  } as React.CSSProperties
                }
              >
                <span className="book-label">
                  <span className="washi -top-3 left-1/2 h-5 w-16 -translate-x-1/2 -rotate-3" />
                  {name}
                </span>
                {index % 2 ? (
                  <Sprig className="book-art" />
                ) : (
                  <span className="book-art flex flex-col items-center justify-end">
                    <Crown className="w-3/4" />
                    <Flower className="w-2/5" />
                  </span>
                )}
              </a>
            </li>
          );
        })}
      </ul>
      <Mascot className="mt-6 w-28 sm:w-36" />
      <div className="toasts">{notice}</div>
    </main>
  );
}
