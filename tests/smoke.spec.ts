import { test, expect } from '@playwright/test';

/**
 * Playwright treats a leading "/" in `page.goto()` as origin-absolute, which
 * would drop the deploy base path. `go()` keeps every navigation inside the
 * base, which is exactly what the university host serves.
 */
export async function go(page: import('@playwright/test').Page, path: string) {
  return page.goto(path.replace(/^\/+/, ''));
}

const ROUTES = ['/', '/work', '/about', '/contact', '/archive/night-fury'];

for (const path of ROUTES) {
  test(`${path} renders one h1 with no console errors`, async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text());
    });

    const response = await go(page, path);
    expect(response?.status()).toBe(200);
    await expect(page.locator('h1')).toHaveCount(1);
    expect(errors).toEqual([]);
  });
}
