import { expect, test, type Page } from "@playwright/test";

/**
 * The storage contract, exercised on both engines.
 *
 * These are the behaviours that protect a learner's work: it survives a reload,
 * it can leave the device and come back, deleting takes two steps, a removed
 * slide can be restored, and a broken store is impossible to miss.
 *
 * Each test gets a fresh browser context, so storage starts empty every time —
 * no cleanup between cases.
 */

const saved = /Saved \d/; // "Saved 13:04" — not the initial "Saved automatically"

async function openBuilder(page: Page) {
  await page.goto("/#/builder");
  await expect(page.getByTestId("quiz-builder")).toBeVisible();
}

async function openShelf(page: Page) {
  await page.getByRole("button", { name: "Open my quizzes" }).click();
  return page.getByRole("dialog", { name: "My quizzes" });
}

test("a draft survives a reload", async ({ page }) => {
  await openBuilder(page);
  await page.locator("#builder-title").fill("Reload proof");
  await expect(page.getByRole("status")).toContainText(saved, {
    timeout: 8000,
  });

  await page.reload();
  const shelf = await openShelf(page);
  await expect(shelf.getByText("Reload proof")).toBeVisible();

  await shelf.getByRole("button", { name: "Open", exact: true }).click();
  await expect(page.locator("#builder-title")).toHaveValue("Reload proof");
});

test("a draft can leave the device and come back", async ({ page }) => {
  await openBuilder(page);
  await page.locator("#builder-title").fill("Exported quiz");
  await expect(page.getByRole("status")).toContainText(saved, {
    timeout: 8000,
  });

  const shelf = await openShelf(page);
  const downloadPromise = page.waitForEvent("download");
  await shelf.getByRole("button", { name: "Export all" }).click();
  const download = await downloadPromise;
  const exported = await download.path();
  expect(exported).toBeTruthy();

  // Two steps to delete, then confirm it is really gone.
  await shelf.getByRole("button", { name: /^Delete / }).click();
  await shelf.getByRole("button", { name: "Delete", exact: true }).click();
  await expect(shelf.getByText("Nothing saved yet")).toBeVisible();

  await shelf.locator('input[type="file"]').setInputFiles(exported!);
  await expect(shelf.getByText("Exported quiz")).toBeVisible();
});

test("deleting a quiz takes two steps", async ({ page }) => {
  await openBuilder(page);
  await page.locator("#builder-title").fill("Keep me");
  await expect(page.getByRole("status")).toContainText(saved, {
    timeout: 8000,
  });

  const shelf = await openShelf(page);
  await shelf.getByRole("button", { name: /^Delete / }).click();
  await expect(shelf.getByText(/This can't be undone/)).toBeVisible();
  await shelf.getByRole("button", { name: "Cancel" }).click();

  await expect(shelf.getByText("Keep me")).toBeVisible();
});

test("a removed slide can be undone", async ({ page }) => {
  await openBuilder(page);
  await page.getByRole("button", { name: /^Add Matching/ }).click();
  // The new slide becomes active, so the badge shows it, not the first one.
  await expect(page.getByText(/Slide 2 \/ 2/)).toBeVisible();

  await page.getByRole("button", { name: "Delete seedling 2" }).click();
  const toast = page.getByRole("status").filter({ hasText: "Slide removed" });
  await expect(toast).toBeVisible();
  await expect(page.getByText(/Slide 1 \/ 1/)).toBeVisible();

  await toast.getByRole("button", { name: "Undo" }).click();
  await expect(page.getByText(/Slide 2 \/ 2/)).toBeVisible();
});

test("a failed save is loud and offers a download", async ({ page }) => {
  await openBuilder(page);

  // Make every write fail, the way a full or blocked store would.
  await page.evaluate(() => {
    (IDBObjectStore.prototype as unknown as { put: () => never }).put =
      function put() {
        throw new DOMException("Quota exceeded", "QuotaExceededError");
      };
  });

  await page.locator("#builder-title").fill("Will not save");
  const alert = page.getByRole("alert");
  await expect(alert).toContainText(/Couldn't save/i, { timeout: 8000 });
  await expect(page.getByRole("status")).toContainText("Not saved");

  const downloadPromise = page.waitForEvent("download");
  await alert.getByRole("button", { name: /Download a copy/ }).click();
  const download = await downloadPromise;
  expect(await download.path()).toBeTruthy();
});
