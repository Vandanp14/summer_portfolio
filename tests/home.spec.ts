import { test, expect } from '@playwright/test';
import { go } from './helpers';

test('landing leads with the positioning line and four doors', async ({ page }) => {
  await go(page, '/');

  await expect(page.locator('h1')).toContainText('Vandan Patel');
  await expect(page.locator('[data-tile]')).toHaveCount(4);
  await expect(page.getByRole('link', { name: /all work/i })).toBeVisible();
});

test('landing shows generated covers for selected work', async ({ page }) => {
  await go(page, '/');

  const covers = page.locator('[data-cover]');
  await expect(covers).toHaveCount(2);

  const seeds = await covers.evaluateAll((els) => els.map((el) => el.getAttribute('data-cover')));
  expect(seeds).toEqual(['11', '23']);
});

test('landing keeps all content visible under reduced motion', async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await context.newPage();
  await go(page, '/');

  for (const selector of ['h1', '[data-tile]', '[data-stat]']) {
    const el = page.locator(selector).first();
    await expect(el).toBeVisible();
    expect(await el.evaluate((n) => getComputedStyle(n).opacity)).toBe('1');
  }

  await context.close();
});
