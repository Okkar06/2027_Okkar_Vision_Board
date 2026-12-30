type HeaderProps = {
  completed: number;
  total: number;
};

function daysOf2027(date: Date): { passed: number; remaining: number } {
  const year = 2027;
  const daysInYear = 365;
  const start = Date.UTC(year, 0, 1);
  const nextYear = Date.UTC(year + 1, 0, 1);
  const current = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  const passed = Math.min(
    daysInYear,
    Math.max(0, Math.floor((current - start) / 86_400_000) + 1),
  );

  if (current >= nextYear) return { passed: daysInYear, remaining: 0 };
  if (current < start) return { passed: 0, remaining: daysInYear };
  return { passed, remaining: daysInYear - passed };
}

export function Header({ completed, total }: HeaderProps) {
  const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);
  const { passed, remaining } = daysOf2027(new Date());

  return (
    <header className="space-y-4 border-b border-stone-200 pb-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium uppercase tracking-wide text-stone-500">
            My vision board
          </p>
          <h1 className="text-4xl font-semibold text-stone-900">2027</h1>
        </div>
        <p className="text-sm text-stone-600">
          {passed} days passed · {remaining} days remaining
        </p>
      </div>
      <div className="space-y-1">
        <div className="flex justify-between text-sm">
          <span>Overall progress</span>
          <span>{percentage}%</span>
        </div>
        <progress
          className="h-2 w-full accent-stone-700"
          value={completed}
          max={total || 1}
          aria-label="Overall progress"
        />
      </div>
    </header>
  );
}
