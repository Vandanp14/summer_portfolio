# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: smoke.spec.ts >> /contact renders one h1 with no console errors
- Location: tests/smoke.spec.ts:10:3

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
  3  | export async function go(page: import('@playwright/test').Page, path: string) {
  4  |   return page.goto(path.replace(/^\/+/, ''));
  5  | }
  6  | 
  7  | const ROUTES = ['/', '/work', '/about', '/contact', '/archive/night-fury'];
  8  | 
  9  | for (const path of ROUTES) {
  10 |   test(`${path} renders one h1 with no console errors`, async ({ page }) => {
  11 |     const errors: string[] = [];
  12 |     page.on('console', (m) => {
  13 |       if (m.type() === 'error') errors.push(m.text());
  14 |     });
  15 | 
  16 |     const response = await go(page, path);
> 17 |     expect(response?.status()).toBe(200);
     |                                ^ Error: expect(received).toBe(expected) // Object.is equality
  18 |     await expect(page.locator('h1')).toHaveCount(1);
  19 |     expect(errors).toEqual([]);
  20 |   });
  21 | }
  22 | 
```