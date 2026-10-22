import { test, expect } from '@playwright/test';
import { go } from './helpers';

/** Projects that ship a designed mockup image instead of generated cover art. */
const WITH_IMAGE = [
  ['fanatics', 'fanatics.png'],
  ['mfp-coach', 'mfp-coach.png'],
  ['transit-tracker', 'transit-tracker.png'],
  ['http-server', 'http-server.png'],
  ['job-scraper', 'job-aggregator.png'],
  ['ta-grading', 'grading-automation.png'],
] as const;

for (const [slug, file] of WITH_IMAGE) {
  test(`/work/${slug} leads with its mockup image`, async ({ page, request }) => {
    await go(page, `/work/${slug}`);

    const img = page.locator('img[data-project-image]').first();
    await expect(img).toBeVisible();

    const src = await img.getAttribute('src');
    expect(src).toContain(`/images/projects/${file}`);
    expect(src?.startsWith('/~vpatel4/portfolio/')).toBe(true);

    const res = await request.get(src!);
    expect(res.status(), src!).toBe(200);

    const alt = await img.getAttribute('alt');
    expect(alt?.toLowerCase()).toContain('mockup');
  });
}

test('a project without a mockup falls back to generated cover art', async ({ page }) => {
  await go(page, '/work/transit-ledger');

  await expect(page.locator('[data-cover]').first()).toBeVisible();
  await expect(page.locator('img[data-project-image]')).toHaveCount(0);
});

test('the work index shows the mockups too', async ({ page }) => {
  await go(page, '/work');

  await expect(page.locator('img[data-project-image]').first()).toBeVisible();
});
