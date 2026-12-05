import { expect, test } from "@playwright/test";

test("unauthenticated universities admin redirects to login", async ({
  page,
}) => {
  await page.goto("/admin/universities");

  await expect(page).toHaveURL(/\/login/);
  await expect(
    page.getByRole("heading", { level: 1, name: "Staff sign in" }),
  ).toBeVisible();
});

test("missing public school slug shows not found", async ({ page }) => {
  await page.goto("/schools/does-not-exist-university");

  // Cache Components streams a 200 shell; notFound() still renders the not-found UI.
  await expect(page.getByRole("heading", { name: "404" })).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "This page could not be found." }),
  ).toBeVisible();
});
