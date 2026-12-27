import { test, expect } from '@playwright/test';

test.describe('Storefront Smoke & Responsive Navigation Tests', () => {
  test('Home page renders key mobile-first sections and navigation', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/Dey Opticals/);
    await expect(page.locator('button[aria-label="View banner 1"]')).toBeVisible();
    await expect(page.locator('text=Shop by Category')).toBeVisible();
    await expect(page.locator('text=Popular Frame Shapes')).toBeVisible();
  });

  test('Login page renders form controls and forgot password link', async ({ page }) => {
    await page.goto('/login');
    await page.fill('input[name="email"]', 'test@example.com');
    await page.fill('input[name="password"]', 'password123');
    await expect(page.locator('a[href="/forgot-password"]')).toBeVisible();
    await expect(page.locator('button[type="submit"]')).toBeVisible();
  });

  test('Cart empty state and informational routes load without 404', async ({ page }) => {
    await page.goto('/cart');
    await expect(page.locator('text=Your Cart is Empty')).toBeVisible();

    await page.goto('/about');
    await expect(page.locator('h1', { hasText: 'About Dey Opticals' })).toBeVisible();

    await page.goto('/shipping-policy');
    await expect(page.locator('h1', { hasText: 'Shipping Policy' })).toBeVisible();
  });
});
