import { expect, test } from "@playwright/test";

test.describe("desktop navbar", () => {
  test("hover opens a panel that stays open while the cursor is in it", async ({
    page,
  }) => {
    await page.goto("/");
    const nav = page.getByRole("navigation", { name: "Main" });
    const teams = nav.getByRole("button", { name: "Teams" });
    const players = nav.getByRole("link", { name: "Players" });

    await expect(players).toBeHidden();
    await teams.hover();
    await expect(players).toBeVisible();
    await teams.click();
    await expect(teams).toHaveAttribute("aria-expanded", "true");

    await players.hover();
    await page.waitForTimeout(400);
    await expect(players).toBeVisible();

    await page.mouse.move(600, 600);
    await expect(players).toBeHidden();
  });

  test("keyboard opens, walks into, and dismisses a panel", async ({
    page,
  }) => {
    await page.goto("/");
    const nav = page.getByRole("navigation", { name: "Main" });
    const matches = nav.getByRole("button", { name: "Matches" });

    await matches.focus();
    await page.keyboard.press("Enter");
    await expect(matches).toHaveAttribute("aria-expanded", "true");
    await page.keyboard.press("Tab");
    await expect(nav.getByRole("link", { name: "Schedule" })).toBeFocused();

    await page.keyboard.press("Escape");
    await expect(matches).toBeFocused();
    await expect(matches).toHaveAttribute("aria-expanded", "false");

    await page.keyboard.press("ArrowDown");
    await expect(nav.getByRole("link", { name: "Schedule" })).toBeFocused();

    // Tabbing past the last link moves on and closes the panel.
    for (let i = 0; i < 3; i += 1) await page.keyboard.press("Tab");
    await expect(nav.getByRole("button", { name: "Teams" })).toBeFocused();
    await expect(matches).toHaveAttribute("aria-expanded", "false");
  });

  test("respects reduced motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");

    await expect(page.locator("#nav-panel-teams")).toHaveCSS(
      "transition-property",
      "none",
    );
  });
});

test.describe("mobile navbar", () => {
  test.use({ viewport: { width: 375, height: 740 }, hasTouch: true });

  test("tap opens the menu and its sections", async ({ page }) => {
    await page.goto("/");
    const mobile = page.getByRole("navigation", { name: "Mobile" });

    await expect(mobile).toBeHidden();
    await page.getByRole("button", { name: "Open menu" }).tap();
    await mobile.getByRole("button", { name: "About" }).tap();
    await expect(mobile.getByRole("link", { name: "Rules" })).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(mobile).toBeHidden();
  });
});

test("staff sign-in has no public navbar", async ({ page }) => {
  await page.goto("/login");

  await expect(page.getByRole("link", { name: "CPL home" })).toHaveCount(0);
});
