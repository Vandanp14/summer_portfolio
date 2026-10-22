import { test, expect } from '@playwright/test';
import { go } from './helpers';

const SLUGS = [
  'fanatics',
  'mfp-coach',
  'transit-ledger',
  'mint-game-hub',
  'transit-tracker',
  'ta-grading',
  'http-server',
  'job-scraper',
  'rsvp-tracker',
  'ai-collab-agent',
];

for (const slug of SLUGS) {
  test(`/work/${slug} renders with exactly one readable headline`, async ({ page }) => {
    const res = await go(page, `/work/${slug}`);
    expect(res?.status()).toBe(200);

    await expect(page.locator('h1')).toHaveCount(1);

    const color = await page.locator('body').evaluate((n) => getComputedStyle(n).color);
    expect(color).not.toBe('rgb(5, 5, 6)');
  });
}

test('every link on the work index resolves', async ({ page, request }) => {
  await go(page, '/work');

  const hrefs = await page
    .locator('[data-project-link]')
    .evaluateAll((els) => els.map((el) => el.getAttribute('href') ?? ''));

  expect(hrefs).toHaveLength(10);
  for (const href of hrefs) {
    const res = await request.get(href);
    expect(res.status(), href).toBe(200);
  }
});

test('a case study shows its facts and its next project', async ({ page }) => {
  await go(page, '/work/fanatics');

  await expect(page.locator('h1')).toHaveText('Fanatics');
  await expect(page.getByText('Elixir', { exact: false }).first()).toBeVisible();
  await expect(page.locator('[data-stat]').first()).toBeVisible();
  await expect(page.getByRole('link', { name: /mfp coach/i })).toBeVisible();
});
