import { expect, test } from "@playwright/test";
import { unlock } from "./unlock";

test.beforeEach(({ page }) => unlock(page, "myat-thiri"));

test("a ticked goal is still ticked after a reload", async ({ page }) => {
  await page.goto("./#/goals");
  const goal = page.getByRole("checkbox", { name: "Crochet" });
  await expect(goal).not.toBeChecked();
  await goal.check();
  await page.reload();
  await expect(goal).toBeChecked();
});

test("two people keep separate journals", async ({ page }) => {
  await unlock(page, "okkar");
  await page.goto("./#/okkar/goals");
  await page.getByRole("checkbox", { name: "English" }).check();
  await expect(page.getByRole("checkbox", { name: "Chinese" })).toBeVisible();

  await unlock(page, "myat-thiri");
  await page.goto("./#/myat-thiri/goals");
  await page.reload();
  await expect(page.getByRole("checkbox", { name: "Crochet" })).toBeVisible();
  await expect(
    page.getByRole("checkbox", { name: "English" }),
  ).not.toBeChecked();
  await expect(page.getByRole("checkbox", { name: "Chinese" })).toHaveCount(0);
});

test("switching journals locks both", async ({ page }) => {
  await page.goto("./#/myat-thiri/cover");
  await page.getByRole("link", { name: /Switch journal/ }).click();
  for (const name of ["Myat Thiri", "Okkar"]) {
    await page.getByRole("link", { name }).click();
    await expect(page.getByLabel("PIN")).toBeFocused();
    await expect(page.locator(".notebook")).toHaveCount(0);
    await page.getByLabel("PIN").fill("0");
    await page.getByLabel("PIN").press("Enter");
    await expect(page.getByRole("alert")).toContainText("isn’t right");
    await page.getByRole("link", { name: "Back to both journals" }).click();
  }
});

test("works with the keyboard alone", async ({ page }) => {
  await page.goto("./#/myat-thiri/cover");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to page" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#main")).toBeFocused();

  await page.goto("./#/goals");
  const goal = page.getByRole("checkbox", { name: "Meditate" });
  await goal.focus();
  await page.keyboard.press("Space");
  await expect(goal).toBeChecked();
  await expect(page.getByText("Meditate, done. 2 left")).toBeAttached();
});

test("board edits survive a reload", async ({ page }) => {
  await page.goto("./#/goals");
  await page.getByRole("button", { name: "Edit board" }).click();

  const title = page.getByLabel("Goal: Nail art");
  await title.fill("Nail art with tiny crowns");
  await title.press("Enter");
  await page.getByLabel("New goal in Skills").fill("Whistle");
  await page.getByLabel("New goal in Skills").press("Enter");
  await page.getByRole("button", { name: "Move or delete CCNA" }).click();
  await page.getByRole("button", { name: "Move CCNA up" }).click();
  await expect(
    page.getByRole("button", { name: "Move CCNA up" }),
  ).toBeFocused();
  await page.getByLabel("Name of the new category").fill("Music");
  await page.getByLabel("Name of the new category").press("Enter");

  await page.reload();
  await expect(
    page.getByRole("checkbox", { name: "Nail art with tiny crowns" }),
  ).toBeVisible();
  await expect(page.getByRole("checkbox", { name: "Whistle" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Music" })).toBeVisible();
  await expect(
    page.getByRole("region", { name: "Studies" }).getByRole("checkbox"),
  ).toHaveCount(3);
  await expect(
    page.getByRole("region", { name: "Studies" }).getByRole("listitem").nth(1),
  ).toContainText("CCNA");
});

test("goals can be dragged into another category", async ({ page }) => {
  await page.goto("./#/goals");
  await page.getByRole("button", { name: "Edit board" }).click();
  const grip = page.locator('[data-goal="english"] [title="Drag to reorder"]');
  await grip.scrollIntoViewIfNeeded();
  const from = (await grip.boundingBox())!;
  const to = (await page.locator('[data-goal="ccna"]').boundingBox())!;
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
  await page.mouse.down();
  await page.mouse.move(to.x + 60, to.y + to.height * 0.75, { steps: 8 });
  await page.mouse.up();
  await expect(
    page.locator('[data-goals="studies"] [data-goal="english"]'),
  ).toBeVisible();
});

test("money starts blank and offers to tick the goal at the target", async ({
  page,
}) => {
  await page.goto("./#/money");
  const paid = page.getByLabel("Paid so far for Student loan");
  const total = page.getByLabel("Full loan for Student loan");
  await expect(paid).toHaveValue("");
  await expect(total).toHaveValue("");

  await paid.fill("-5");
  await paid.press("Enter");
  await expect(page.getByRole("alert")).toContainText("Enter a number");
  await paid.fill("500");
  await total.fill("1,000");
  await total.press("Enter");
  await expect(page.getByText("You made it!")).toBeVisible();
  await page.getByRole("button", { name: "Tick “Pay off ½" }).click();

  await page.goto("./#/wins");
  await expect(
    page.getByRole("heading", { name: "Pay off ½ of student loan" }),
  ).toBeVisible();
});

test("backup exports, resets, undoes and imports", async ({ page }) => {
  await page.goto("./#/goals");
  const goal = page.getByRole("checkbox", { name: "Snowboarding" });
  const pocket = page.getByRole("button", { name: "Back pocket" });
  await goal.check();

  await pocket.click();
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export" }).click();
  const backup = await (await download).path();

  await page.getByRole("button", { name: "Reset…" }).click();
  await page.getByRole("button", { name: "Reset progress" }).click();
  await expect(goal).not.toBeChecked();
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(goal).toBeChecked();
  await goal.uncheck();

  await pocket.click();
  await page.getByLabel("Import a backup file").setInputFiles({
    name: "bad.json",
    mimeType: "application/json",
    buffer: Buffer.from("nope"),
  });
  await expect(page.getByRole("alert")).toContainText("not a valid");
  await page.getByLabel("Import a backup file").setInputFiles(backup);
  await expect(goal).toBeChecked();
});

test("makes a share image", async ({ page }) => {
  await page.goto("./#/goals");
  await page.getByRole("button", { name: "Back pocket" }).click();
  await page.getByRole("button", { name: "Make image" }).click();
  const preview = page.getByAltText("Preview of your vision board");
  await expect(preview).toBeVisible({ timeout: 25_000 });
  const size = await preview.evaluate((image: HTMLImageElement) => [
    image.naturalWidth,
    image.naturalHeight,
  ]);
  expect(size[0]).toBe(1080);
  expect(size[1]).toBeGreaterThan(1000);
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Save PNG" }).click();
  expect((await download).suggestedFilename()).toMatch(/\.png$/);
});

test("opens offline once installed", async ({ page, context }) => {
  await page.goto("./#/myat-thiri/cover");
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  await context.setOffline(true);
  await page.goto("./#/travel");
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Places to go" }),
  ).toBeVisible();
});

test("petals fall, unless motion is reduced", async ({ page }) => {
  await page.goto("./#/goals");
  await page.getByRole("checkbox", { name: "English" }).check();
  await expect(page.locator("body > canvas")).toBeAttached();

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  await page.getByRole("checkbox", { name: "Meditate" }).check();
  await expect(page.getByText("Meditate, done.")).toBeAttached();
  await expect(page.locator("body > canvas")).toHaveCount(0);
});
