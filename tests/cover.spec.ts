import { test, expect } from '@playwright/test';
import { coverParams } from '../src/lib/cover';

test('cover params are deterministic for a seed', () => {
  expect(coverParams(11)).toEqual(coverParams(11));
  expect(coverParams(23)).toEqual(coverParams(23));
});

test('different seeds produce visibly different covers', () => {
  const seen = new Set<string>();
  for (const seed of [7, 11, 13, 19, 23, 29, 37, 41, 53, 61]) {
    const p = coverParams(seed);
    seen.add(`${p.hue}-${p.rings}-${p.cols}`);
  }
  expect(seen.size).toBe(10);
});

test('cover params stay inside their bounds', () => {
  for (const seed of [0, 1, 11, 37, 99, 999]) {
    const p = coverParams(seed);
    expect(p.hue).toBeGreaterThanOrEqual(0);
    expect(p.hue).toBeLessThan(360);
    expect(p.rings).toBeGreaterThanOrEqual(3);
    expect(p.rings).toBeLessThanOrEqual(7);
    expect(p.cols).toBeGreaterThanOrEqual(4);
    expect(p.cols).toBeLessThanOrEqual(10);
  }
});
