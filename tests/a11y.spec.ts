import { test, expect } from '@playwright/test';
import { go } from './helpers';

test('the copy-email control is reachable and operable by keyboard', async ({ page }) => {
  await go(page, '/contact');

  const copy = page.getByRole('button', { name: /patelvandan024@gmail\.com/i });
  await expect(copy).toBeVisible();
  await copy.focus();
  await expect(copy).toBeFocused();

  await page.keyboard.press('Enter');
  await expect(page.getByRole('status')).toContainText(/copied|could not copy/i);
});

test('focus rings are visible on the first tab stop', async ({ page }) => {
  await go(page, '/work');

  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: /skip to content/i });
  await expect(skip).toBeFocused();

  const outline = await skip.evaluate((n) => {
    const s = getComputedStyle(n);
    return { width: s.outlineWidth, style: s.outlineStyle };
  });
  expect(outline.style).not.toBe('none');
  expect(parseFloat(outline.width)).toBeGreaterThan(0);
});

test('no infinite animation survives reduced motion', async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await context.newPage();

  for (const path of ['/', '/work', '/work/fanatics']) {
    await go(page, path);
    const loops = await page.evaluate(() =>
      document.getAnimations().filter((a) => {
        const iterations = a.effect?.getTiming().iterations;
        return iterations === Infinity;
      }).length,
    );
    expect(loops, path).toBe(0);
  }

  await context.close();
});

test('every page has a unique title and a non-empty description', async ({ page }) => {
  const seen = new Set<string>();

  for (const path of ['/', '/work', '/work/fanatics', '/about', '/contact']) {
    await go(page, path);
    const title = await page.title();
    expect(title.length, path).toBeGreaterThan(10);
    expect(seen.has(title), `${path} reuses "${title}"`).toBe(false);
    seen.add(title);

    const description = await page.locator('meta[name="description"]').getAttribute('content');
    expect(description?.length ?? 0, path).toBeGreaterThan(40);
  }
});
