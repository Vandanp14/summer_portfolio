import { test, expect } from '@playwright/test';
import { go } from './helpers';

test('work index lists four flagship projects and six supporting ones', async ({ page }) => {
  await go(page, '/work');

  await expect(page.locator('h1')).toContainText('Work');
  await expect(page.locator('[data-flagship]')).toHaveCount(4);
  await expect(page.locator('[data-supporting]')).toHaveCount(6);
});

test('every project link on the work index points at a detail route', async ({ page }) => {
  await go(page, '/work');

  const hrefs = await page
    .locator('[data-project-link]')
    .evaluateAll((els) => els.map((el) => el.getAttribute('href') ?? ''));

  expect(hrefs).toHaveLength(10);
  for (const href of hrefs) {
    expect(href.startsWith('/~vpatel4/portfolio/work/')).toBe(true);
  }
});

test('work index does not overflow at 360px', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await go(page, '/work');
  await expect(page.locator('h1')).toContainText('Work');

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(1);
});
