# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: smoke.spec.ts >> /contact renders one h1 with no console errors
- Location: tests/smoke.spec.ts:15:3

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
  2  | 
  3  | /**
  4  |  * Playwright treats a leading "/" in `page.goto()` as origin-absolute, which
  5  |  * would drop the deploy base path. `go()` keeps every navigation inside the
  6  |  * base, which is exactly what the university host serves.
  7  |  */
  8  | export async function go(page: import('@playwright/test').Page, path: string) {
  9  |   return page.goto(path.replace(/^\/+/, ''));
  10 | }
  11 | 
  12 | const ROUTES = ['/', '/work', '/about', '/contact', '/archive/night-fury'];
  13 | 
  14 | for (const path of ROUTES) {
  15 |   test(`${path} renders one h1 with no console errors`, async ({ page }) => {
  16 |     const errors: string[] = [];
  17 |     page.on('console', (m) => {
  18 |       if (m.type() === 'error') errors.push(m.text());
  19 |     });
  20 | 
  21 |     const response = await go(page, path);
> 22 |     expect(response?.status()).toBe(200);
     |                                ^ Error: expect(received).toBe(expected) // Object.is equality
  23 |     await expect(page.locator('h1')).toHaveCount(1);
  24 |     expect(errors).toEqual([]);
  25 |   });
  26 | }
  27 | 
```