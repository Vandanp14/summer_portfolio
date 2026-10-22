import { test, expect } from '@playwright/test';
import { joinBase, isActive } from '../src/lib/routes';

test('joinBase keeps every route inside the deploy base path', () => {
  expect(joinBase('/~vpatel4/portfolio/', '/work')).toBe('/~vpatel4/portfolio/work');
  expect(joinBase('/~vpatel4/portfolio/', 'work')).toBe('/~vpatel4/portfolio/work');
  expect(joinBase('/~vpatel4/portfolio', '/work/fanatics')).toBe('/~vpatel4/portfolio/work/fanatics');
  expect(joinBase('/', '/')).toBe('/');
  expect(joinBase('', '/')).toBe('/');
});

test('isActive matches a route and its children only', () => {
  expect(isActive('/', '/')).toBe(true);
  expect(isActive('/work', '/')).toBe(false);
  expect(isActive('/work', '/work')).toBe(true);
  expect(isActive('/work/fanatics', '/work')).toBe(true);
  expect(isActive('/workbench', '/work')).toBe(false);
});
