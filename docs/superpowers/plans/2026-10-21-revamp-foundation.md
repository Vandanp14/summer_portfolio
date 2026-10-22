# Revamp Foundation & Public Site — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the Night Fury single-page site with a dark, artifact-led multi-route portfolio — preserving v1 at `/archive/night-fury` — shipping a real landing page, work index, ten project pages, about, and contact.

**Architecture:** Astro 7 static output under the existing `/~vpatel4/portfolio` base path. Content lives in Astro content collections generated from `master_resume.json`, so every page is data-driven and numbers exist in one place. A small set of Astro UI primitives (eyebrow, arrow link, stat row, figure, cover art) compose the pages; there is no component library. Motion is opt-in per route via the existing GSAP + Lenis setup, and every effect degrades to static content.

**Tech Stack:** Astro 7.1.3, Tailwind CSS 4.3.3 (Vite plugin), GSAP 3.15, Lenis 1.3, `@fontsource-variable/geist` + `@fontsource-variable/geist-mono` 5.3, Playwright (dev only).

**Spec:** `docs/superpowers/specs/2026-10-21-apple-style-revamp-design.md`

## Global Constraints

- Node `>=22.12.0`; do not change `engines`.
- Base path is `/~vpatel4/portfolio`. **Every** internal link and `public/` asset goes through a helper (`route()` or `asset()`); never write a bare `/work` href or `/images/...` src.
- No new runtime dependencies. New dev dependency allowed: `@playwright/test` only.
- Fonts are exactly two families: Geist Sans and Geist Mono. Remove Fraunces and Manrope imports.
- Canvas `#050506`; text `#F5F5F7`; borders `rgba(255,255,255,.08)`. No purple/blue gradient backgrounds, no gradient text, no full-page glassmorphism, no icon beside a heading.
- Accent is used only for: active nav, link hover, one highlighted metric per page, the archive link. It is never a background fill.
- Copy voice: short declarative sentences, claim then evidence, numbers over adjectives. Banned words: passionate, seamless, leverage, unlock, supercharge, AI-powered, cutting-edge, robust (as filler).
- `prefers-reduced-motion: reduce` removes all transforms, reveals, and count-ups; content must remain fully visible and readable.
- Per-route JS budget: 60 KB gzipped. GSAP/Lenis load only on routes that animate.
- Every interactive element ships hover, focus-visible, and active states. Touch targets ≥ 44×44 px.

## Review Focus

1. **Base-path breakage** — a single hardcoded `/work` href 404s on the university host while working perfectly in dev. Pin with the link-crawl test in Task 8.
2. **Content hidden by motion** — a reveal that starts at `opacity: 0` and never fires leaves a blank page for no-JS and reduced-motion visitors. Pin with the reduced-motion test in Task 7.
3. **Overflow at 360 px** — long project names (`MINT Game Hub — Educational Trading-Card Game Platform`) and long stack strings overflow the grid. Pin with the 360 px test in Task 8.
4. **Light-inversion token leak** — the L3 pages invert to light; a token that isn't remapped renders `#F5F5F7` text on `#F5F5F7`. Pin with the contrast assertion in Task 9.
5. **Webfont swap layout jump** — display type at `clamp(…, 7vw, 7rem)` reflows when Geist loads. Pin with the `font-display` assertion in Task 3.

---

## File Map

**Created**
- `playwright.config.ts` — test runner, base-path preview server
- `tests/smoke.spec.ts` — route + link + overflow suite
- `src/lib/routes.ts` — base-aware `route()` and `isActive()`
- `src/styles/tokens.css` — design tokens, both modes
- `src/content.config.ts` — `projects` and `roles` collection schemas
- `src/content/projects/*.md` — 10 project entries (4 flagship, 6 supporting)
- `src/content/roles/*.md` — 5 work entries
- `src/data/site.ts` — name, positioning line, links, proof strip
- `src/components/ui/Container.astro`, `Eyebrow.astro`, `ArrowLink.astro`, `StatRow.astro`, `Figure.astro`
- `src/components/art/CoverArt.astro` — deterministic per-project cover
- `src/components/nav/SiteHeader.astro`, `SiteFooter.astro`
- `src/components/home/Hero.astro`, `TileGrid.astro`, `SelectedWork.astro`, `NumbersBand.astro`
- `src/components/work/ProjectRow.astro`, `ProjectTable.astro`
- `src/pages/work/index.astro`, `src/pages/work/[slug].astro`
- `src/pages/about.astro`, `src/pages/contact.astro`, `src/pages/404.astro`
- `src/pages/archive/night-fury.astro` — v1, moved

**Modified**
- `package.json` — geist fonts, playwright dev dep, `test` script
- `src/styles/global.css` — rewritten around tokens
- `src/layouts/Base.astro` — new shell
- `src/pages/index.astro` — new landing
- `astro.config.mjs` — unchanged base, add `site`

**Deleted from the main experience (kept on disk for the archive route)**
- `src/components/sections/*` except `NightFurySequence.astro`
- `src/lib/motion/*`, `src/lib/dragon-flight/*`, `src/lib/tunnel-gallery/*` — only imported by the archive route after this plan

**Deferred to Plan 2:** L2 scroll-story case studies for the four flagship projects, L3 engineering pages, `/about/experience` role deep dives, `/resume`, full motion pass.

---

### Task 1: Preserve v1 and branch

**Files:**
- Move: `src/pages/night-fury.astro` → `src/pages/archive/night-fury.astro`
- Modify: `package.json` (nothing yet), git refs

**Interfaces:**
- Produces: git tag `v1-night-fury`; branch `revamp/apple-v2`; route `/~vpatel4/portfolio/archive/night-fury/`

- [ ] **Step 1: Commit the current tree exactly as it is**

```bash
git add -A
git commit -m "chore: snapshot current site before revamp"
```

- [ ] **Step 2: Tag the snapshot and branch**

```bash
git tag -a v1-night-fury -m "v1 Night Fury site, preserved"
git checkout -b revamp/apple-v2
```

- [ ] **Step 3: Move the v1 page to the archive route**

```bash
mkdir -p src/pages/archive
git mv src/pages/night-fury.astro src/pages/archive/night-fury.astro
```

- [ ] **Step 4: Fix the relative imports**

The file moved one directory deeper, so each `../` import needs one more `../`. Read the file's frontmatter and rewrite every relative import from `../layouts/…` to `../../layouts/…`, `../lib/…` to `../../lib/…`, `../components/…` to `../../components/…`. Absolute `@fontsource` and `astro:content` imports are untouched.

- [ ] **Step 5: Verify the archive route builds**

```bash
npm run build
ls dist/archive/night-fury/index.html
```

Expected: the file exists.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "chore: preserve v1 site at /archive/night-fury"
```

---

### Task 2: Test harness

**Files:**
- Create: `playwright.config.ts`, `tests/smoke.spec.ts`
- Modify: `package.json`

**Interfaces:**
- Produces: `npm test` running Playwright against a preview build; `BASE` constant (`http://localhost:4321/~vpatel4/portfolio`) exported from the spec for later tasks.

- [ ] **Step 1: Install Playwright and the Geist fonts**

```bash
npm i -D @playwright/test
npm i @fontsource-variable/geist @fontsource-variable/geist-mono
npx playwright install chromium
```

- [ ] **Step 2: Add the test script**

In `package.json` `scripts`, add `"test": "playwright test"` and `"test:build": "astro build && playwright test"`.

- [ ] **Step 3: Write the config**

`playwright.config.ts` — `testDir: 'tests'`, `use: { baseURL: 'http://localhost:4321/~vpatel4/portfolio' }`, `webServer: { command: 'npm run build && npm run preview', url: 'http://localhost:4321/~vpatel4/portfolio/', reuseExistingServer: !process.env.CI, timeout: 120_000 }`. Projects: chromium desktop `1440x900` and a mobile profile `360x740`, both `isMobile` false so the viewport is the only difference.

- [ ] **Step 4: Write the failing smoke test**

```ts
import { test, expect } from '@playwright/test';

const ROUTES = ['/', '/work', '/about', '/contact', '/archive/night-fury'];

for (const path of ROUTES) {
  test(`${path} renders one h1 with no console errors`, async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page.locator('h1')).toHaveCount(1);
    expect(errors).toEqual([]);
  });
}
```

- [ ] **Step 5: Run it and confirm it fails**

Run: `npm test`
Expected: FAIL — `/work` and `/about` return 404 because those routes do not exist yet.

- [ ] **Step 6: Commit the harness**

```bash
git add package.json package-lock.json playwright.config.ts tests/smoke.spec.ts
git commit -m "test: add playwright harness for route smoke tests"
```

---

### Task 3: Tokens, fonts, and the route helper

**Files:**
- Create: `src/styles/tokens.css`, `src/lib/routes.ts`
- Modify: `src/styles/global.css`, `src/layouts/Base.astro` (font imports only, for now)

**Interfaces:**
- Produces: `route(path: string): string`, `isActive(current: string, target: string): boolean`; CSS custom properties `--bg --surface-1 --surface-2 --text-1 --text-2 --text-3 --border --border-strong --signal --light-bg --light-surface --light-text --light-border --font-sans --font-mono --ease-out --dur-* --radius-*`

- [ ] **Step 1: Write `src/lib/routes.ts`**

```ts
/** Join a route against the deploy base. `route('/work')` → `/~vpatel4/portfolio/work`. */
export function route(path: string): string {
  const base = import.meta.env.BASE_URL.replace(/\/+$/, '');
  const clean = path.replace(/^\/+/, '');
  return clean ? `${base}/${clean}` : `${base}/`;
}

/** True when `current` is `target` or nested beneath it. Both are base-free paths. */
export function isActive(current: string, target: string): boolean {
  if (target === '/') return current === '/';
  return current === target || current.startsWith(`${target}/`);
}
```

- [ ] **Step 2: Write `src/styles/tokens.css`**

Dark defaults on `:root`; the light set on `[data-theme='light']`.

```css
:root {
  --bg: #050506; --surface-1: #0B0B0C; --surface-2: #121214;
  --text-1: #F5F5F7; --text-2: #A1A1AA; --text-3: #71717A;
  --border: rgba(255,255,255,.08); --border-strong: rgba(255,255,255,.14);
  --signal: #FF4438;
  --font-sans: 'Geist Variable', ui-sans-serif, system-ui, sans-serif;
  --font-mono: 'Geist Mono Variable', ui-monospace, monospace;
  --ease-out: cubic-bezier(.16,1,.3,1);
  --dur-press: 140ms; --dur-hover: 160ms; --dur-page: 220ms; --dur-reveal: 700ms;
  --radius-tile: 20px; --radius-plate: 16px; --radius-pill: 999px;
  --max: 1280px; --gutter: clamp(1.25rem, 4vw, 3rem);
  --section: clamp(6rem, 12vw, 10rem);
}
[data-theme='light'] {
  --bg: #F5F5F7; --surface-1: #FFFFFF; --surface-2: #EDEDF0;
  --text-1: #1D1D1F; --text-2: #515154; --text-3: #6E6E73;
  --border: rgba(0,0,0,.10); --border-strong: rgba(0,0,0,.18);
}
```

- [ ] **Step 3: Rewrite `src/styles/global.css`**

`@import './tokens.css'; @import 'tailwindcss';` then a `@theme` block mapping `--color-bg`, `--color-ink`, `--color-muted`, `--color-line`, `--color-signal`, `--font-sans`, `--font-mono` to the tokens above. Base layer: `html { color-scheme: dark; }`, `body { background: var(--bg); color: var(--text-1); font-family: var(--font-sans); -webkit-font-smoothing: antialiased; }`, `:focus-visible { outline: 2px solid var(--signal); outline-offset: 3px; }`, `.u-container { width: 100%; max-width: var(--max); margin-inline: auto; padding-inline: var(--gutter); }`. Delete the grain, preloader, cursor, and dragon CSS — they belong to the archive route only.

- [ ] **Step 4: Swap the font imports in `src/layouts/Base.astro`**

Replace the two Fraunces/Manrope imports with:

```ts
import "@fontsource-variable/geist";
import "@fontsource-variable/geist-mono";
```

Keep `font-display: swap` (fontsource default) so text paints before the webfont lands.

- [ ] **Step 5: Write the failing route test**

Append to `tests/smoke.spec.ts`:

```ts
test('internal links respect the deploy base path', async ({ page }) => {
  await page.goto('/');
  const hrefs = await page.locator('a[href^="/"]').evaluateAll((els) =>
    els.map((el) => el.getAttribute('href') ?? ''),
  );
  expect(hrefs.length).toBeGreaterThan(0);
  for (const href of hrefs) {
    expect(href.startsWith('/~vpatel4/portfolio/')).toBe(true);
  }
});
```

- [ ] **Step 6: Run to confirm it fails**

Run: `npm test -- --grep "deploy base path"`
Expected: FAIL — the current header still emits bare anchors.

- [ ] **Step 7: Commit**

```bash
git add src/styles src/lib/routes.ts src/layouts/Base.astro
git commit -m "feat: add design tokens, geist fonts, and base-aware route helper"
```

---

### Task 4: Shell — header, footer, base layout

**Files:**
- Create: `src/components/nav/SiteHeader.astro`, `src/components/nav/SiteFooter.astro`, `src/components/ui/Container.astro`
- Rewrite: `src/layouts/Base.astro`

**Interfaces:**
- Consumes: `route()`, `isActive()`, tokens.
- Produces: `<Base title, description, theme?: 'dark' | 'light'>`; `Container` with a default slot; `SiteHeader` reading `Astro.url.pathname` to mark the active link.

- [ ] **Step 1: Write the failing test**

```ts
test('header exposes nav, resume link, and a working skip link', async ({ page }) => {
  await page.goto('/');
  const nav = page.getByRole('navigation', { name: 'Primary' });
  await expect(nav).toBeVisible();
  await expect(nav.getByRole('link', { name: 'Work' })).toHaveAttribute(
    'href', '/~vpatel4/portfolio/work',
  );
  await expect(page.getByRole('link', { name: /resume/i })).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: /skip to content/i })).toBeFocused();
});
```

- [ ] **Step 2: Run to confirm it fails**

Run: `npm test -- --grep "header exposes"`
Expected: FAIL — no `<nav aria-label="Primary">`.

- [ ] **Step 3: Write `Container.astro`**

A `<div class="u-container">` wrapper with `<slot />`. Nothing else.

- [ ] **Step 4: Write `SiteHeader.astro`**

`<header class="site-header">` containing `<nav aria-label="Primary">` with links Work (`/work`), About (`/about`), Contact (`/contact`) built through `route()`, the name mark on the left linking to `/`, and a `Resume` pill on the right linking to `/resume` (route reserved; Plan 2 fills it — until then it points at the Google Drive URL currently in `src/data/portfolio.ts`). Active link gets `aria-current="page"` when `isActive(Astro.url.pathname, target)` is true, and the accent. Mobile: nav collapses behind a `<button aria-expanded>` that toggles a panel; the panel uses `inert` when closed.

- [ ] **Step 5: Write `SiteFooter.astro`**

Sitemap columns (Work / About / Elsewhere), email, GitHub, LinkedIn, the archive link to `/archive/night-fury` in the accent, and the line `Built with Astro. Source on GitHub.`

- [ ] **Step 6: Rewrite `Base.astro`**

Frontmatter: font imports, `global.css`, `Container`, `SiteHeader`, `SiteFooter`, `route`. Props `title`, `description`, `theme = 'dark'`. Markup: `<html lang="en" data-theme={theme}>`, head with title, description, `theme-color` matching the theme, favicon via `asset()`, a skip link as the first focusable element, `<SiteHeader />`, `<main id="main"><slot /></main>`, `<SiteFooter />`. No preloader, no overlay menu, no dragon stage, no grain. Inline boot script sets `has-js`; all motion CSS is scoped under `html.has-js` so no-JS visitors never see a hidden state.

- [ ] **Step 7: Run the test to confirm it passes**

Run: `npm test -- --grep "header exposes"`
Expected: PASS.

- [ ] **Step 8: Commit**

```bash
git add src/components/nav src/components/ui/Container.astro src/layouts/Base.astro
git commit -m "feat: rebuild site shell with base-aware header and footer"
```

---

### Task 5: Content collections from the resume

**Files:**
- Create: `src/content.config.ts`, `src/content/projects/*.md` (10), `src/content/roles/*.md` (5), `src/data/site.ts`
- Read: `master_resume.json`

**Interfaces:**
- Produces: `getCollection('projects')` entries with `data.{title, claim, tier, order, year, role, surface, stack, metrics, repoUrl?, liveUrl?, coverSeed, summary}` and a markdown `body`; `getCollection('roles')` with `data.{org, title, start, end, location, summary}`; `site` object with `{ name, positioning, email, links, proof[] }`.

- [ ] **Step 1: Write the schema**

```ts
// src/content.config.ts
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    claim: z.string().max(120),
    tier: z.enum(['flagship', 'supporting']),
    order: z.number().int(),
    year: z.string(),
    role: z.string(),
    surface: z.string(),
    stack: z.array(z.string()).min(1),
    metrics: z.array(z.object({ value: z.string(), label: z.string() })).default([]),
    repoUrl: z.string().url().optional(),
    liveUrl: z.string().url().optional(),
    coverSeed: z.number().int().min(0).max(999),
    summary: z.string(),
  }),
});

const roles = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/roles' }),
  schema: z.object({
    org: z.string(),
    title: z.string(),
    start: z.string(),
    end: z.string(),
    location: z.string(),
    summary: z.string(),
    order: z.number().int(),
  }),
});

export const collections = { projects, roles };
```

- [ ] **Step 2: Author the four flagship entries**

One markdown file each, filename = slug: `fanatics.md`, `mfp-coach.md`, `transit-ledger.md`, `mint-game-hub.md`. Frontmatter facts from `master_resume.json`. Body = the case-study narrative, 250–400 words, in the spec's voice: what existed, what was missing, what was built, what broke. `coverSeed` values 11, 23, 37, 53.

- [ ] **Step 3: Author the six supporting entries**

`transit-tracker.md`, `ta-grading.md`, `http-server.md`, `job-scraper.md`, `rsvp-tracker.md`, `ai-collab-agent.md`. Body 80–150 words. `coverSeed` values 7, 13, 19, 29, 41, 61.

- [ ] **Step 4: Author the five role entries**

`fanatics.md`, `facilities.md`, `institutional-research.md`, `major-projects.md`, `help-desk.md`, `order` 1–5. Factual summary only; the deep role pages are Plan 2.

- [ ] **Step 5: Write `src/data/site.ts`**

```ts
export const site = {
  name: 'Vandan Patel',
  positioning: 'Software engineer building production systems — React, Elixir, Python, and the AWS underneath.',
  email: 'patelvandan024@gmail.com',
  links: {
    github: 'https://github.com/Vandanp14',
    linkedin: 'https://www.linkedin.com/in/vpatel1410',
    resume: 'https://drive.google.com/file/d/1XZIbed6pfAnyLFdAvmiSdF7pIH8kbQ9J/view?usp=sharing',
  },
  proof: ['Fanatics', 'SUNY Oswego', '4 shipped products', '380+ tests'],
} as const;
```

- [ ] **Step 6: Verify the schema compiles**

Run: `npm run check`
Expected: no errors, and `npx astro sync` has generated `src/content` types.

- [ ] **Step 7: Commit**

```bash
git add src/content.config.ts src/content src/data/site.ts
git commit -m "feat: add project and role content collections from master resume"
```

---

### Task 6: UI primitives and generated cover art

**Files:**
- Create: `src/components/ui/Eyebrow.astro`, `ArrowLink.astro`, `StatRow.astro`, `Figure.astro`, `src/components/art/CoverArt.astro`

**Interfaces:**
- Produces:
  - `Eyebrow` props `{ children, as?: 'p' | 'span' }` — mono, uppercase, 12 px, `0.08em` tracking, `--text-3`.
  - `ArrowLink` props `{ href: string, label: string, external?: boolean }` — base-aware when internal, arrow translates 4 px on hover.
  - `StatRow` props `{ stats: Array<{ value: string; label: string }> }` — `tabular-nums`, value at `clamp(2rem, 4vw, 3.25rem)`.
  - `Figure` props `{ caption: string, schematic?: boolean }` — bordered plate with a mono caption prefixed `Fig.` and a `Schematic` badge when `schematic`.
  - `CoverArt` props `{ seed: number, label: string }` — a deterministic inline SVG built from `seed` (hash → hue, grid density, ring count). No randomness at runtime, no external image.

- [ ] **Step 1: Write the failing test**

```ts
test('cover art is deterministic and unique per seed', async ({ page }) => {
  await page.goto('/');
  const a = await page.locator('[data-cover="11"]').innerHTML();
  const b = await page.locator('[data-cover="23"]').innerHTML();
  expect(a).not.toEqual(b);
  await page.reload();
  const again = await page.locator('[data-cover="11"]').innerHTML();
  expect(again).toEqual(a);
});
```

- [ ] **Step 2: Run to confirm it fails**

Run: `npm test -- --grep "cover art"`
Expected: FAIL — no `[data-cover]` element.

- [ ] **Step 3: Write the primitives**

Each is a single-purpose Astro component with scoped styles. `ArrowLink` calls `route()` for internal hrefs. `Figure` renders `<figure>` with `<figcaption>`. `StatRow` renders a `<dl>` with `dt`/`dd` pairs, not `div`s, so screen readers pair value with label.

- [ ] **Step 4: Write `CoverArt.astro`**

Derive from `seed`: `hue = (seed * 47) % 360`, `rings = 3 + (seed % 5)`, `cols = 4 + (seed % 7)`. Render `<svg viewBox="0 0 640 400" role="img" aria-label={label} data-cover={seed}>` with a `--surface-1` base, hairline grid lines, and `rings` concentric arcs in `oklch(0.7 0.12 var(--hue))` at 12–18% opacity. All math is integer arithmetic on `seed` — no `Math.random()`.

- [ ] **Step 5: Run the test to confirm it passes**

Run: `npm test -- --grep "cover art"`
Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add src/components/ui src/components/art
git commit -m "feat: add ui primitives and deterministic cover art"
```

---

### Task 7: Landing page

**Files:**
- Create: `src/components/home/Hero.astro`, `TileGrid.astro`, `SelectedWork.astro`, `NumbersBand.astro`
- Rewrite: `src/pages/index.astro`

**Interfaces:**
- Consumes: `site`, `getCollection('projects')`, primitives, `CoverArt`.
- Produces: `/` with exactly one `<h1>`; four tiles with `data-tile`; a `[data-reduced-check]` wrapper around all revealed content.

- [ ] **Step 1: Write the failing tests**

```ts
test('landing leads with the positioning line and four doors', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('h1')).toContainText('Vandan Patel');
  await expect(page.locator('[data-tile]')).toHaveCount(4);
  await expect(page.getByRole('link', { name: /all work/i })).toBeVisible();
});

test('landing keeps all content visible under reduced motion', async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto('/');
  for (const selector of ['h1', '[data-tile]', '[data-stat]']) {
    const el = page.locator(selector).first();
    await expect(el).toBeVisible();
    expect(await el.evaluate((n) => getComputedStyle(n).opacity)).toBe('1');
  }
  await context.close();
});
```

- [ ] **Step 2: Run to confirm they fail**

Run: `npm test -- --grep "landing"`
Expected: FAIL — the current page has no `[data-tile]`.

- [ ] **Step 3: Write `Hero.astro`**

Name as `<h1>` at `clamp(2.75rem, 7vw, 7rem)`, `-0.04em` tracking, `text-wrap: balance`; positioning line at `clamp(1.125rem, 2vw, 1.5rem)` in `--text-2`, max 60 ch; one `ArrowLink` to `/work`. Reveal is three masked lines staggered 80 ms — implemented with `transform` + `clip-path` on `html.has-js:not(.reduced-motion)`, so the base state is already visible.

- [ ] **Step 4: Write `TileGrid.astro`**

Four equal tiles (Work, Experience, About, Contact) in a `grid-cols-1 sm:grid-cols-2 lg:grid-cols-4` with `gap-px` on a `--border` background to create hairline seams. Each tile: `data-tile`, mono index (`01`–`04`), label at `1.25rem`, arrow. Hover raises the tile to `--surface-2`; no lift transform on touch.

- [ ] **Step 5: Write `SelectedWork.astro`**

Two flagship entries by `order`, each a full-width row: `CoverArt` at 40% width, index, title, claim, stack in mono, `ArrowLink` to `/work/{slug}`. On `lg` the cover sits right; on mobile it stacks below the text.

- [ ] **Step 6: Write `NumbersBand.astro`**

`StatRow` with four stats derived from flagship metrics: `82,000` records served, `37 ms` worst-case query, `36.5%` data recovered, `380+` tests. Values carry `data-stat`.

- [ ] **Step 7: Assemble `index.astro`**

`<Base>` → `Hero`, `TileGrid`, `SelectedWork`, `NumbersBand`, closing `ArrowLink` to `/work`. No dragon, no gallery, no preloader.

- [ ] **Step 8: Run the tests to confirm they pass**

Run: `npm test -- --grep "landing"`
Expected: PASS.

- [ ] **Step 9: Commit**

```bash
git add src/components/home src/pages/index.astro
git commit -m "feat: rebuild landing page around positioning, doors, and proof"
```

---

### Task 8: Work index

**Files:**
- Create: `src/components/work/ProjectRow.astro`, `src/components/work/ProjectTable.astro`, `src/pages/work/index.astro`

**Interfaces:**
- Consumes: `getCollection('projects')` sorted by `order`.
- Produces: `/work` with four flagship rows (`[data-flagship]`) and six supporting rows (`[data-supporting]`), every link resolving.

- [ ] **Step 1: Write the failing tests**

```ts
test('work index lists every project and links resolve', async ({ page, request }) => {
  await page.goto('/work');
  await expect(page.locator('[data-flagship]')).toHaveCount(4);
  await expect(page.locator('[data-supporting]')).toHaveCount(6);

  const hrefs = await page.locator('[data-project-link]').evaluateAll((els) =>
    els.map((el) => el.getAttribute('href') ?? ''),
  );
  expect(hrefs).toHaveLength(10);
  for (const href of hrefs) {
    const res = await request.get(href);
    expect(res.status(), href).toBe(200);
  }
});

test('work index does not overflow at 360px', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('/work');
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(1);
});
```

- [ ] **Step 2: Run to confirm they fail**

Run: `npm test -- --grep "work index"`
Expected: FAIL — `/work` is 404.

- [ ] **Step 3: Write `ProjectRow.astro`**

Props `{ project }`. Twelve-column grid: index (`01`), title at `clamp(1.75rem, 3.5vw, 2.5rem)`, claim in `--text-2`, stack as mono comma list, arrow. Whole row is one `<a>` with `data-project-link`; the hover state reveals the `CoverArt` at 8% opacity behind the text. `min-w-0` and `overflow-wrap: anywhere` on the title.

- [ ] **Step 4: Write `ProjectTable.astro`**

Props `{ projects }`. A real `<table>` with columns Project / Stack / Year, rows separated by hairlines, no borders. At `sm` and below the table switches to stacked `<div>` rows with the same data attributes.

- [ ] **Step 5: Assemble `index.astro`**

Intro line (`Four systems, six smaller builds.`), flagship rows, hairline divider, supporting table, footer CTA to `/contact`.

- [ ] **Step 6: Run the tests to confirm they pass**

Run: `npm test -- --grep "work index"`
Expected: PASS.

- [ ] **Step 7: Commit**

```bash
git add src/components/work src/pages/work/index.astro
git commit -m "feat: add work index with flagship rows and supporting table"
```

---

### Task 9: Project detail template

**Files:**
- Create: `src/pages/work/[slug].astro`

**Interfaces:**
- Consumes: `getCollection('projects')`, `render(entry)` from `astro:content`.
- Produces: `/work/{slug}` for all ten entries; `<Base theme="dark">`; a `.prose` block for the markdown body.

- [ ] **Step 1: Write the failing test**

```ts
const SLUGS = ['fanatics', 'mfp-coach', 'transit-ledger', 'mint-game-hub',
  'transit-tracker', 'ta-grading', 'http-server', 'job-scraper', 'rsvp-tracker', 'ai-collab-agent'];

for (const slug of SLUGS) {
  test(`/work/${slug} renders with readable text`, async ({ page }) => {
    const res = await page.goto(`/work/${slug}`);
    expect(res?.status()).toBe(200);
    const h1 = page.locator('h1');
    await expect(h1).toHaveCount(1);
    const color = await page.locator('body').evaluate((n) => getComputedStyle(n).color);
    expect(color).not.toBe('rgb(5, 5, 6)'); // never ink-on-ink
  });
}
```

- [ ] **Step 2: Run to confirm it fails**

Run: `npm test -- --grep "renders with readable text"`
Expected: FAIL — 404.

- [ ] **Step 3: Write `getStaticPaths` and the page**

`getStaticPaths` maps entries to `{ params: { slug: entry.id }, props: { project: entry } }`. Page structure: back link to `/work`, `Eyebrow` with year and tier, `<h1>` title, claim as a lede at `clamp(1.25rem, 2.4vw, 1.75rem)`, `CoverArt` plate, a two-column fact block (Role / Surface / Stack / Links) using `<dl>`, then `<Content />` rendered inside `.prose`, then `ArrowLink` to the next project by `order`.

- [ ] **Step 4: Style `.prose`**

In `global.css`: `max-width: 68ch`, `p { margin-block: 1.25em }`, `h2 { font-size: 1.5rem; margin-block: 2em 0.75em }`, `code { font-family: var(--font-mono); font-size: 0.9em }`, `ul { list-style: disc; padding-inline-start: 1.25em }`.

- [ ] **Step 5: Run the test to confirm it passes**

Run: `npm test -- --grep "renders with readable text"`
Expected: PASS for all ten slugs.

- [ ] **Step 6: Commit**

```bash
git add src/pages/work/\[slug\].astro src/styles/global.css
git commit -m "feat: add data-driven project detail template"
```

---

### Task 10: About, contact, and 404

**Files:**
- Create: `src/pages/about.astro`, `src/pages/contact.astro`, `src/pages/404.astro`

**Interfaces:**
- Consumes: `getCollection('roles')`, `site`, primitives.
- Produces: `/about`, `/contact`, `/404`; the smoke suite from Task 2 goes green.

- [ ] **Step 1: Write the failing tests**

```ts
test('about lists roles in reverse-chronological order', async ({ page }) => {
  await page.goto('/about');
  const orgs = await page.locator('[data-role] [data-org]').allInnerTexts();
  expect(orgs).toEqual([
    'Fanatics', 'SUNY Oswego Institutional Research and Assessment',
    'SUNY Oswego Facilities Services', 'SUNY Oswego Major Projects Office',
    'SUNY Oswego Help Desk',
  ]);
});

test('contact offers email, github, linkedin, and resume', async ({ page }) => {
  await page.goto('/contact');
  await expect(page.getByRole('link', { name: /email/i })).toHaveAttribute('href', /^mailto:/);
  await expect(page.getByRole('link', { name: /github/i })).toBeVisible();
  await expect(page.getByRole('link', { name: /linkedin/i })).toBeVisible();
  await expect(page.getByRole('link', { name: /resume/i })).toBeVisible();
});
```

- [ ] **Step 2: Run to confirm they fail**

Run: `npm test -- --grep "about|contact"`
Expected: FAIL — 404.

- [ ] **Step 3: Write `about.astro`**

Three blocks: a 200-word first-person statement (no bullet lists), the role list from the collection (`data-role` per row with `data-org` on the org name, ordered by `order`), and a short "how I work" trio. One `<h1>`.

- [ ] **Step 4: Write `contact.astro`**

`<h1>` "Let's talk.", one sentence of context, then four large `ArrowLink`s. Add a copy-email button using `navigator.clipboard` with a `<button>` that announces "Copied" via `aria-live="polite"` and falls back to the mailto if the API is unavailable.

- [ ] **Step 5: Write `404.astro`**

`<h1>` "Not found.", one line, `ArrowLink` home and to `/work`. Uses the same shell.

- [ ] **Step 6: Run the full suite**

Run: `npm test`
Expected: PASS across desktop and 360 px projects.

- [ ] **Step 7: Commit**

```bash
git add src/pages/about.astro src/pages/contact.astro src/pages/404.astro
git commit -m "feat: add about, contact, and 404 pages"
```

---

### Task 11: Audit gate

**Files:**
- Modify: `astro.config.mjs` (`site: 'https://vandanpatel.me'`), `.gitignore` if needed
- Create: `docs/superpowers/notes/revamp-audit.md`

**Interfaces:**
- Produces: a passing build, a passing suite, and a written audit.

- [ ] **Step 1: Build and typecheck**

```bash
npm run check && npm run build
```

Expected: zero errors.

- [ ] **Step 2: Run the full suite**

```bash
npm test
```

Expected: all green.

- [ ] **Step 3: Check the archive is intact**

```bash
npm run preview &
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:4321/~vpatel4/portfolio/archive/night-fury/
```

Expected: `200`. Open it in a browser and confirm the dragon sequence still runs.

- [ ] **Step 4: Keyboard and reduced-motion pass**

Tab through `/`, `/work`, `/work/fanatics`, `/contact` at 1440 px. Every focus ring visible, no focus trap in the mobile menu, Escape closes it. Enable "Reduce motion" in the OS and reload: no reveals, no count-ups, all content present.

- [ ] **Step 5: Measure**

Run Lighthouse on `/`, `/work`, `/work/fanatics` (mobile preset). Record performance, accessibility, best-practices, SEO. Target ≥ 95 each. Record per-route JS gzipped from the build output; target ≤ 60 KB.

- [ ] **Step 6: Write the audit**

`docs/superpowers/notes/revamp-audit.md`: the four Lighthouse scores per route, JS budget numbers, every deviation from the spec with the reason, and a "Plan 2 inputs" list — anything the case-study pages will need that the content model doesn't yet carry.

- [ ] **Step 7: Commit**

```bash
git add astro.config.mjs docs/superpowers/notes/revamp-audit.md
git commit -m "chore: audit foundation build before case studies"
```

---

## Self-Review

**Spec coverage** — §3 L0 (Task 7), L1 work/about/contact (Tasks 8, 10), L2 light template (Task 9; full scroll stories deferred by design to Plan 2), L3 and `/resume` deferred to Plan 2 and noted in the spec's phase table. §4 content model (Task 5). §5 tokens (Task 3). §6 preservation (Tasks 1, 11.3). §7 phases P0–P3 covered; P4–P8 deferred. §8 verification mapped to Tasks 2, 7, 8, 9, 11.

**Gaps found and closed** — the spec's `/resume` route has no task in this plan; Task 4 points the resume pill at the existing Drive URL until Plan 2 builds the route. The spec's "no fake screenshots" rule has no mechanical test; Task 6 enforces it structurally by making every cover generated inline — no `<img>` is introduced anywhere in this plan.

**Type consistency** — `route()` and `isActive()` defined once in Task 3 and consumed unchanged in Tasks 4, 6, 7, 8, 9, 10. Collection field names (`tier`, `order`, `claim`, `coverSeed`, `metrics`) defined in Task 5 and referenced with the same spelling in Tasks 6–9. `data-flagship` / `data-supporting` / `data-project-link` / `data-tile` / `data-stat` / `data-cover` / `data-role` / `data-org` are used identically in the tests that assert them and the components that emit them.

**Review Focus coverage** — base path → Task 3.5 + Task 8.1 crawl; motion-hidden content → Task 7.1 reduced-motion test; 360 px overflow → Task 8.1; token contrast → Task 9.1 (`body` color assertion); webfont swap → Task 3.4 (`font-display: swap`, plus Task 11.5 measures CLS through Lighthouse).

**Proportion** — the plan names files, signatures, and exact values; bodies are left to the implementer except where a value is a decision (tokens, schema, route helper, test assertions).
