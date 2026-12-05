import { expect, test } from "@playwright/test";

test("home page loads", async ({ page }) => {
  const response = await page.goto("/");

  expect(response?.status()).toBe(200);
  await expect(page).toHaveTitle("Collegiate Pool League");
  await expect(
    page.getByRole("heading", { level: 1, name: "Collegiate Pool League" }),
  ).toBeVisible();
});
