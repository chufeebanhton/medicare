import { expect, test } from "@playwright/test";

test("Load Medicare app without runtime errors", async ({ page }) => {
  const pageErrors: Error[] = [];
  page.on("pageerror", (err) => pageErrors.push(err));

  await page.goto("/");

  await expect(page).toHaveTitle("Medicare");
  await expect(page.locator("#app")).toHaveText("Medicare Application");
  expect(pageErrors).toEqual([]);
});
