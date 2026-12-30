import type { Tracker } from "../state/schema";
import { initialCategories, type Category } from "./goals";
import { okkarCategories } from "./okkar";

export type Profile = {
  /** Used in links and backups. Never change it. */
  id: string;
  name: string;
  /** Default goals. */
  categories: Category[];
  /** Default money trackers. Amounts always start blank. */
  trackers: Tracker[];
  /** Where this journal is saved. Changing it would lose saved data. */
  storageKey: string;
  /** Where version 1 kept its progress. Read once to migrate, never written. */
  legacyKey?: string;
};

export const okkar: Profile = {
  id: "okkar",
  name: "Okkar",
  categories: okkarCategories,
  trackers: [],
  storageKey: "vb2027:okkar:board",
};

/** The first journal, so its keys have no name in them. */
export const myatThiri: Profile = {
  id: "myat-thiri",
  name: "Myat Thiri",
  categories: initialCategories,
  trackers: [
    {
      id: "university-savings",
      kind: "savings",
      title: "University savings",
      goalId: "save-for-university",
      total: null,
      current: null,
      fraction: 1,
    },
    {
      id: "student-loan",
      kind: "loan",
      title: "Student loan",
      goalId: "student-loan",
      total: null,
      current: null,
      fraction: 0.5,
    },
  ],
  storageKey: "vb2027:board",
  legacyKey: "vb2027:progress",
};

/** In the order the first page shows them. */
export const PROFILES = [okkar, myatThiri];
