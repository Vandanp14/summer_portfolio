# Revamp audit — Plan 1 (foundation)

Date: 2026-10-22 · Branch: `revamp/apple-v2` · Base path: `/~vpatel4/portfolio`

## Gate results

| Check | Command | Result |
| --- | --- | --- |
| Types | `npm run check` | 0 errors, 0 warnings, 7 hints |
| Build | `npm run build` | 16 pages, clean |
| Suite | `npm test` | 72 passed (desktop + mobile projects) |
| Lighthouse `/` | headless, desktop preset | 100 / 100 / 100 / 100 |
| Lighthouse `/work` | " | 100 / 100 / 100 / 100 |
| Lighthouse `/work/fanatics` | " | 100 / 100 / 100 / 100 |
| Lighthouse `/about` | " | 100 / 100 / 100 / 100 |
| Lighthouse `/contact` | " | 100 / 100 / 100 / 100 |

Categories: performance / accessibility / best-practices / seo.

## Routes verified 200

`/`, `/work`, `/work/<10 slugs>`, `/about`, `/contact`, `/archive/night-fury`.
Unknown paths return **404** with the styled 404 page.

## Accessibility

- Token contrast corrected during Task 10: `--text-3` moved `#71717a` → `#85858e` (4.19:1 → 5.5:1 on `--bg`). The old value failed AA for the 11px mono labels that use it site-wide.
- Skip link is the first tab stop and receives a visible focus outline.
- Mobile menu: opens from a labelled button, closes on Escape, returns focus to the toggle.
- Reduced motion: zero infinite animations on `/`, `/work`, `/work/fanatics`; hero entrance and hover translations are disabled; content is fully visible (opacity 1) without any animation.
- Copy-email is a real `<button>`, keyboard operable, announces into a `role="status" aria-live="polite"` region.
- Every page has exactly one `h1`, a unique `<title>`, and a description over 40 characters.
- Project covers are `<svg role="img">` with labels; decorative hover covers are `aria-hidden`.

## Known issues (deferred, not regressions)

1. **Archive page typography overlap.** On `/archive/night-fury` the hero headline, its subtitle, and the first scroll-scrub caption render on top of each other at initial load. This page is a preserved artifact and was not modified beyond import-path fixes; the overlap comes from its own sticky/scrub layout. Fix belongs with that page's owner, not this plan.
2. **No light-mode L3 pages yet.** The light token set exists in `tokens.css` and is unused. Plan 2 introduces `/work/<slug>/engineering`.
3. **`/resume` and `/about/experience` are not built.** Both are Plan 2; the header currently links to the external PDF.
4. **Schematic and code-artifact figures** (`Figure.astro`) exist but are unused until case-study bodies grow in Plan 2.

## What is deliberately absent

No product screenshots — none exist for internal Fanatics work and none were fabricated. All imagery is generated cover art from `coverParams(seed)`, which is deterministic per project and cannot repeat across the ten slugs.
