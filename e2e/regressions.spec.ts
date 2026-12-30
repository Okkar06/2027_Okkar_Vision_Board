import { expect, test } from "@playwright/test";
import { unlock } from "./unlock";

test.beforeEach(({ page }) => unlock(page, "myat-thiri"));

test("a malformed link still opens the page", async ({ page }) => {
  await page.goto("./#/goals/%");
  await expect(page.getByRole("heading", { name: "My goals" })).toBeVisible();
});

test("a page that fails to load leaves the tabs working", async ({ page }) => {
  await page.route(/MoneyView/, (route) => route.abort());
  await page.goto("./#/money");
  await expect(page.getByRole("button", { name: "Reload" })).toBeVisible();
  await page.getByRole("link", { name: "Travel" }).click();
  await expect(
    page.getByRole("heading", { name: "Places to go" }),
  ).toBeFocused();
});

test("a half-typed date never clears the saved one", async ({ page }) => {
  await page.goto("./#/goals");
  await page.getByRole("checkbox", { name: "Crochet" }).check();
  await page.goto("./#/wins");
  const date = page.getByRole("button", { name: "change date for Crochet" });
  await date.click();
  const input = page.getByLabel("Date finished: Crochet");
  await input.press("Backspace");
  await page.getByRole("heading", { name: "Wins of 2027" }).click();
  await expect(date).toBeVisible();

  await date.click();
  await input.press("Escape");
  await expect(date).toBeFocused();

  await date.click();
  await page.getByRole("button", { name: "Remove date" }).click();
  await expect(
    page.getByRole("button", { name: "Add a date for Crochet" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(date).toBeVisible();
});

test("Undo works while a field is being edited", async ({ page }) => {
  await page.goto("./#/goals");
  await page.getByRole("button", { name: "Edit board" }).click();
  const remove = page.getByRole("button", { name: "Move or delete CCNA" });
  await remove.click();
  await page.getByRole("button", { name: "Delete CCNA", exact: true }).click();
  await page.getByLabel("Goal: NR3 II (?)").fill("NR3 II, spring");
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(remove).toBeVisible();
  await expect(page.getByLabel("Goal: NR3 II, spring")).toBeVisible();

  await remove.click();
  await page.getByRole("button", { name: "Delete CCNA", exact: true }).click();
  await expect(remove).toHaveCount(0);
  await page.keyboard.press("Control+z");
  await expect(remove).toBeVisible();
});

test("a goal moves category only when Move is pressed", async ({ page }) => {
  await page.goto("./#/goals");
  await page.getByRole("button", { name: "Edit board" }).click();
  await page.getByRole("button", { name: "Move or delete CCNA" }).click();
  await page.getByLabel("Category for CCNA").selectOption("Skills");
  await expect(
    page.locator('[data-goals="studies"] [data-goal="ccna"]'),
  ).toBeVisible();
  await page.getByRole("button", { name: "Move CCNA", exact: true }).click();
  await expect(
    page.locator('[data-goals="skills"] [data-goal="ccna"]'),
  ).toBeVisible();
});

test("focused controls stay clear of the bottom tabs", async ({ page }) => {
  await page.goto("./#/goals");
  const tabs = page.locator(".tabs");
  test.skip(
    (await tabs.evaluate((nav) => getComputedStyle(nav).position)) !== "fixed",
    "Only phones have a bottom bar.",
  );
  await page.locator("#main").focus();
  for (let index = 0; index < 40; index += 1) {
    await page.keyboard.press("Tab");
    const hidden = await page.evaluate(() => {
      const bar = document.querySelector(".tabs")!.getBoundingClientRect();
      const box = document.activeElement!.getBoundingClientRect();
      return document.activeElement!.closest("main")
        ? box.bottom > bar.top
        : false;
    });
    expect(hidden).toBe(false);
  }
});
