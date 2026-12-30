import { CategoryCard } from "./components/CategoryCard";
import { Footer } from "./components/Footer";
import { Header } from "./components/Header";
import { ProgressSummary } from "./components/ProgressSummary";
import { useGoals } from "./hooks/useGoals";

export default function App() {
  const { categories, toggleGoal, updateNote, importProgress, resetProgress } =
    useGoals();
  const completed = categories.reduce(
    (count, category) =>
      count + category.goals.filter((goal) => goal.done).length,
    0,
  );
  const total = categories.reduce(
    (count, category) => count + category.goals.length,
    0,
  );

  return (
    <main className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      <Header completed={completed} total={total} />
      <section
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
        aria-label="Goals by category"
      >
        {categories.map((category) => (
          <CategoryCard
            key={category.id}
            category={category}
            onToggle={toggleGoal}
            onNoteChange={updateNote}
          />
        ))}
      </section>
      <ProgressSummary categories={categories} />
      <Footer
        categories={categories}
        onImport={importProgress}
        onReset={resetProgress}
      />
    </main>
  );
}
