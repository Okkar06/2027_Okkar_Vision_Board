export const BOARD_YEAR = 2027;

export const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

const DAY_MS = 86_400_000;

/** Local calendar date as YYYY-MM-DD. */
export function today(date = new Date()): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export function isCalendarDate(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return false;
  const [year, month, day] = match.slice(1).map(Number) as [
    number,
    number,
    number,
  ];
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

/** "2027-01-03" becomes "3 January", with the year added when it isn't 2027. */
export function formatDate(value: string): string {
  const [year, month, day] = value.split("-").map(Number);
  const label = `${day} ${MONTHS[(month ?? 1) - 1]}`;
  return year === BOARD_YEAR ? label : `${label} ${year}`;
}

export function yearProgress(date = new Date()) {
  const start = Date.UTC(BOARD_YEAR, 0, 1);
  const total = (Date.UTC(BOARD_YEAR + 1, 0, 1) - start) / DAY_MS;
  const current = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  const elapsed = Math.round((current - start) / DAY_MS);
  const day = Math.min(total, Math.max(0, elapsed + 1));
  return {
    total,
    /** Day of the year, 0 before it starts. */
    day,
    daysUntilStart: Math.max(0, -elapsed),
    daysLeft: total - day,
    isOver: elapsed >= total,
    fraction: day / total,
  };
}
