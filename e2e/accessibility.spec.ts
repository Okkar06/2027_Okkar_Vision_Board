import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { unlock } from "./unlock";

test.beforeEach(({ page }) => unlock(page, "myat-thiri"));

const VIEWS = ["cover", "goals", "travel", "money", "wins", "reflect"];

async function expectAccessible(page: Page) {
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations).toEqual([]);
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overflow, "scrolls sideways").toBeLessThanOrEqual(0);
}

for (const colorScheme of ["light", "dark"] as const) {
  test.describe(`${colorScheme} mode`, () => {
    test.use({ colorScheme, contextOptions: { reducedMotion: "reduce" } });

    for (const view of VIEWS) {
      test(`${view} has no detectable accessibility problems`, async ({
        page,
      }) => {
        await page.goto(`./#/${view}`);
        await expect(page.locator("#view-title")).toBeVisible();
        if (view === "goals") {
          await page.getByRole("checkbox", { name: "CCNA" }).check();
        }
        await expectAccessible(page);
      });
    }

    test("the first page has no detectable accessibility problems", async ({
      page,
    }) => {
      await page.goto("./");
      await expect(page.getByRole("link", { name: "Okkar" })).toBeVisible();
      await expectAccessible(page);
    });

    test("the PIN page has no detectable accessibility problems", async ({
      page,
    }) => {
      await page.goto("./#/okkar/cover");
      await page.getByLabel("PIN").fill("0");
      await page.getByRole("button", { name: "Open journal" }).click();
      await expect(page.getByRole("alert")).toContainText("isn’t right");
      await expectAccessible(page);
    });

    test("edit mode has no detectable accessibility problems", async ({
      page,
    }) => {
      await page.goto("./#/goals");
      await page.getByRole("button", { name: "Edit board" }).click();
      await page.getByRole("button", { name: "Move or delete CCNA" }).click();
      await expectAccessible(page);
    });

    test("back pocket has no detectable accessibility problems", async ({
      page,
    }) => {
      await page.goto("./#/myat-thiri/cover");
      await page.getByRole("button", { name: "Back pocket" }).click();
      await page.getByRole("button", { name: "Reset…" }).click();
      await expectAccessible(page);
    });
  });
}
