import { test, expect } from '@playwright/test';
import { go } from './helpers';

test('landing leads with the positioning line and four doors', async ({ page }) => {
  await go(page, '/');

  await expect(page.locator('h1')).toContainText('Vandan Patel');
  await expect(page.locator('[data-tile]')).toHaveCount(4);
  await expect(page.getByRole('link', { name: /all work/i })).toBeVisible();
});

test('landing leads with the two flagship mockups', async ({ page }) => {
  await go(page, '/');

  const images = page.locator('img[data-project-image]');
  await expect(images).toHaveCount(2);

  const srcs = await images.evaluateAll((els) => els.map((el) => el.getAttribute('src') ?? ''));
  expect(srcs[0]).toContain('/images/projects/fanatics.png');
  expect(srcs[1]).toContain('/images/projects/mfp-coach.png');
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
