import type { Lock } from "../lib/lock";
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
  /** Salted hash of the PIN, made with `npm run pin`. */
  lock: Lock;
};

export const okkar: Profile = {
  id: "okkar",
  name: "Okkar",
  categories: okkarCategories,
  trackers: [],
  storageKey: "vb2027:okkar:board",
  lock: {
    salt: "3fcfa7801d8a475f4f0c14521fa288fb",
    hash: "65395c5900f9bab189686a2e56a8f9b20bd18158dcdb784cc4626a0de7d320ac",
  },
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
  lock: {
    salt: "4d30882e2b50f9ce4d0acfa9ccd31292",
    hash: "fb32272a6be945117cf4a379152a0321f896a331323905a6a378e1b831581c5d",
  },
};

/** In the order the first page shows them. */
export const PROFILES = [okkar, myatThiri];
