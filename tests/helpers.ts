import type { Page } from '@playwright/test';

/**
 * Playwright treats a leading "/" in `page.goto()` as origin-absolute, which
 * would drop the deploy base path. `go()` keeps every navigation inside the
 * base, which is exactly what the university host serves.
 */
export async function go(page: Page, path: string) {
  return page.goto(path.replace(/^\/+/, ''));
}
