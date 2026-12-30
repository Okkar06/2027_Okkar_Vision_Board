/** Trips with a place on the map, matched to goals by ID. */
export const TRIPS = [
  {
    goalId: "china",
    name: "China",
    x: 364,
    y: 183,
    label: { x: 390, y: 192, anchor: "start" },
    tone: "var(--alert)",
    // A pagoda.
    art: "M-20 24h40M-14 24V10h28v14M-20 10C-8 8 8 8 20 10L12-2h-24ZM-9-2v-10H9v10M-15-12C-6-14 6-14 15-12L0-26ZM-3 24v-8h6v8",
  },
  {
    goalId: "tioman-malaysia",
    name: "Tioman",
    x: 365,
    y: 477,
    label: { x: 388, y: 440, anchor: "start" },
    tone: "var(--sage-ink)",
    // A palm on a beach.
    art: "M-24 20C-12 12 12 12 24 20M-2 15C-4 2-2-6 3-14M3-14C-6-22-16-18-20-10M3-14C14-24 22-18 24-10M3-14C-4-12-10-6-10 2M3-14C12-12 16-6 16 2M-20 26c6-3 8 3 14 0s8 3 14 0 8 2 12 0",
  },
  {
    goalId: "kashmir-india",
    name: "Kashmir",
    x: 111,
    y: 187,
    label: { x: 111, y: 230, anchor: "middle" },
    tone: "var(--lavender-ink)",
    // Snowy mountains.
    art: "M-28 20-10-14 0 4 9-10 28 20ZM-16-3l6 4 5-5M5-3l5 4 5-3M-22 26c6-3 8 3 14 0s8 3 14 0 10 2 14 0",
  },
  {
    goalId: "thailand",
    name: "Thailand",
    x: 337,
    y: 366,
    label: { x: 358, y: 352, anchor: "start" },
    tone: "var(--lavender-ink)",
    // A temple spire.
    art: "M-24 24h48M-18 24v-8h36v8M-14 16c0-8 4-12 7-14h14c3 2 7 6 7 14M-7 2c0-8 4-12 5-18h4c1 6 5 10 5 18M0-16v-12M-5-5H5",
  },
] as const;

export type Trip = (typeof TRIPS)[number];
