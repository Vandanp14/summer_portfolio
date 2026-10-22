/**
 * Cover art parameters — every project cover is generated from its own seed.
 *
 * Pure integer math, no randomness: the same seed always produces the same
 * graphic, so a cover can never drift between builds and no two projects in the
 * index share one. The numbers are deliberately small primes so that adjacent
 * seeds land far apart on the hue wheel.
 */
export interface CoverParams {
  /** 0–359. Fed to `oklch()` so the hue is perceptual, not sRGB. */
  hue: number;
  /** Concentric arcs, 3–7. */
  rings: number;
  /** Grid columns, 4–10. */
  cols: number;
}

export function coverParams(seed: number): CoverParams {
  const s = Math.abs(Math.trunc(seed));
  return {
    hue: (s * 47) % 360,
    rings: 3 + (s % 5),
    cols: 4 + (s % 7),
  };
}
