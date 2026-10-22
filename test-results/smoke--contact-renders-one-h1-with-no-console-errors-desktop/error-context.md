# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: smoke.spec.ts >> /contact renders one h1 with no console errors
- Location: tests/smoke.spec.ts:7:3

# Error details

```
Error: expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 404
```

# Page snapshot

```yaml
- main [ref=e2]:
  - 'heading "404: Not Found" [level=1] [ref=e7]'
  - generic [ref=e8]: "Path: /contact"
```

# Test source

```ts
  1  | import { test, expect } from '@playwright/test';
  2  | import { go } from './helpers';
  3  | 
  4  | const ROUTES = ['/', '/work', '/about', '/contact', '/archive/night-fury'];
  5  | 
  6  | for (const path of ROUTES) {
  7  |   test(`${path} renders one h1 with no console errors`, async ({ page }) => {
  8  |     const errors: string[] = [];
  9  |     page.on('console', (m) => {
  10 |       if (m.type() === 'error') errors.push(m.text());
  11 |     });
  12 | 
  13 |     const response = await go(page, path);
> 14 |     expect(response?.status()).toBe(200);
     |                                ^ Error: expect(received).toBe(expected) // Object.is equality
  15 |     await expect(page.locator('h1')).toHaveCount(1);
  16 |     expect(errors).toEqual([]);
  17 |   });
  18 | }
  19 | 
  20 | test('header exposes nav, resume link, and a working skip link', async ({ page }, testInfo) => {
  21 |   test.skip(testInfo.project.name === 'mobile', 'desktop nav bar; covered by the menu test');
  22 | 
  23 |   await go(page, '/');
  24 | 
  25 |   const nav = page.getByRole('navigation', { name: 'Primary' });
  26 |   await expect(nav).toBeVisible();
  27 |   await expect(nav.getByRole('link', { name: 'Work' })).toHaveAttribute(
  28 |     'href',
  29 |     '/~vpatel4/portfolio/work',
  30 |   );
  31 |   await expect(page.getByRole('link', { name: /resume/i }).first()).toBeVisible();
  32 | 
  33 |   await page.keyboard.press('Tab');
  34 |   await expect(page.getByRole('link', { name: /skip to content/i })).toBeFocused();
  35 | });
  36 | 
  37 | test('mobile menu opens, closes on Escape, and traps nothing', async ({ page }, testInfo) => {
  38 |   test.skip(testInfo.project.name !== 'mobile', 'mobile-only behaviour');
  39 | 
  40 |   await go(page, '/');
  41 | 
  42 |   const toggle = page.getByRole('button', { name: /menu/i });
  43 |   const panel = page.locator('#mobile-nav');
  44 | 
  45 |   await expect(panel).toBeHidden();
  46 |   await toggle.click();
  47 |   await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  48 |   await expect(panel.getByRole('link', { name: 'Work' })).toBeVisible();
  49 | 
  50 |   await page.keyboard.press('Escape');
  51 |   await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  52 |   await expect(panel).toBeHidden();
  53 |   await expect(toggle).toBeFocused();
  54 | });
  55 | 
```