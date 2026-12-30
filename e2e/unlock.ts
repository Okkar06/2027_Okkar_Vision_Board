import type { Page } from "@playwright/test";

/** Skips the PIN, so real PINs never appear in the tests. */
export function unlock(page: Page, profileId: "okkar" | "myat-thiri") {
  return page.addInitScript(
    (id) => window.sessionStorage.setItem("vb2027:unlocked", id),
    profileId,
  );
}
