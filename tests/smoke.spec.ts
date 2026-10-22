import { test, expect } from '@playwright/test';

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

test('header exposes nav, resume link, and a working skip link', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === 'mobile', 'desktop nav bar; covered by the menu test');

  await go(page, '/');

  const nav = page.getByRole('navigation', { name: 'Primary' });
  await expect(nav).toBeVisible();
  await expect(nav.getByRole('link', { name: 'Work' })).toHaveAttribute(
    'href',
    '/~vpatel4/portfolio/work',
  );
  await expect(page.getByRole('link', { name: /resume/i }).first()).toBeVisible();

  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: /skip to content/i })).toBeFocused();
});

test('mobile menu opens, closes on Escape, and traps nothing', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'mobile', 'mobile-only behaviour');

  await go(page, '/');

  const toggle = page.getByRole('button', { name: /menu/i });
  const panel = page.locator('#mobile-nav');

  await expect(panel).toBeHidden();
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await expect(panel.getByRole('link', { name: 'Work' })).toBeVisible();

  await page.keyboard.press('Escape');
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await expect(panel).toBeHidden();
  await expect(toggle).toBeFocused();
});
