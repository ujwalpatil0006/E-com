import { expect, test } from "@playwright/test";

test.describe("storefront", () => {
  test("home page renders the VELORA brand", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveTitle(/VELORA/i);
    await expect(page.getByRole("link", { name: /VELORA/i }).first()).toBeVisible();
  });

  test("shop lists products and opens a product page", async ({ page }) => {
    await page.goto("/shop");
    const productLinks = page.locator('a[href^="/product/"]');
    await expect(productLinks.first()).toBeVisible();
    await productLinks.first().click();
    await expect(page).toHaveURL(/\/product\//);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });

  test("deals and compare pages load", async ({ page }) => {
    await page.goto("/deals");
    await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible();

    await page.goto("/compare");
    await expect(page.getByRole("heading", { name: /compare/i }).first()).toBeVisible();
  });

  test("customer can sign in and view orders", async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel("Email address").fill("customer@velora.shop");
    await page.locator("#password").fill("Velora@123");
    await page.getByRole("button", { name: /sign in|log in|continue/i }).click();

    await expect(page).toHaveURL(/\/account/, { timeout: 15_000 });
    await page.goto("/account/orders");
    await expect(page.getByRole("heading", { name: /orders/i }).first()).toBeVisible();
  });

  test("concierge opens and answers a prompt", async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    const trigger = page.getByRole("button", { name: /open velora concierge/i });
    await expect(trigger).toBeVisible();
    await page.waitForTimeout(750);
    await trigger.click();

    await expect(page.getByText("Aria · VELORA concierge")).toBeVisible({
      timeout: 10_000,
    });
    await page.getByRole("button", { name: "What's trending?" }).click();
    await expect(page.getByText(/picks|strongest|match/i).first()).toBeVisible({
      timeout: 15_000,
    });
  });
});
