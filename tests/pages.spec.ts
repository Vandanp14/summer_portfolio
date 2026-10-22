import { test, expect } from '@playwright/test';
import { go } from './helpers';

test('about lists roles in reverse-chronological order', async ({ page }) => {
  await go(page, '/about');

  const orgs = await page.locator('[data-role] [data-org]').allInnerTexts();
  expect(orgs).toEqual([
    'Fanatics',
    'SUNY Oswego Facilities Services',
    'SUNY Oswego Institutional Research and Assessment',
    'SUNY Oswego Major Projects Office',
    'SUNY Oswego Help Desk',
  ]);
});

test('contact offers email, github, linkedin, and resume', async ({ page }) => {
  await go(page, '/contact');

  await expect(page.getByRole('link', { name: /email/i }).first()).toHaveAttribute('href', /^mailto:/);
  await expect(page.getByRole('link', { name: /github/i }).first()).toBeVisible();
  await expect(page.getByRole('link', { name: /linkedin/i }).first()).toBeVisible();
  await expect(page.getByRole('link', { name: /resume/i }).first()).toBeVisible();
});

test('an unknown route renders the 404 page', async ({ page }) => {
  const res = await go(page, '/this-route-does-not-exist');
  expect(res?.status()).toBe(404);

  await expect(page.locator('h1')).toContainText('Not found');
  await expect(
    page.getByRole('main').getByRole('link', { name: 'Home', exact: true }),
  ).toBeVisible();
});
