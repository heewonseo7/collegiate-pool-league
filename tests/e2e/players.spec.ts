import { expect, test } from "@playwright/test";

test("unauthenticated players admin redirects to login", async ({ page }) => {
  await page.goto("/admin/players");

  await expect(page).toHaveURL(/\/login/);
  await expect(
    page.getByRole("heading", { level: 1, name: "Staff sign in" }),
  ).toBeVisible();
});
