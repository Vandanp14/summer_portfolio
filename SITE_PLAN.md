# SITE_PLAN.md — v2 ground-up rebuild: "NIGHT FLIGHT"
2026-07-21 · Full creative control granted. Previous site preserved on `night-flight-transform`
(43ba1ec, pushed). This build starts from zero on branch `v2-night-flight`.

## 0 · BRIEF
- Class: **creative portfolio** (hiring artifact for a CS student → SWE intern; Awwwards-tier bar).
- Mood (from user history): moody, cinematic, magical, dragon/HTTYD, "not template".
- Content inventory (real, carried from v1): all copy in the old `portfolioData.js` + `resume.md`
  (name, 4 roles, 4 projects, skills, contact links); 10 hiking/travel photos `public/gallery/`;
  3 CC0/CC-BY dragon glbs `public/models/`; hand-drawn anime Night Fury SVG.
- Hard constraints: deploys to `https://…/~vpatel4/portfolio` (university static host) →
  static output, `base: '/~vpatel4/portfolio'`, relative-safe asset URLs. No CMS, no auth.
- Signature-moment candidate: the dragon itself, scroll-flying with the reader.

## 0.5 · DECODE
No new vibe language to decode — direction is architect-decided this round. The v1 tunnel
construct ("cylinder gallery + volumetric beam") is already a confirmed read and returns as
the climax section.

## 1 · STACK (per references/stack-verdict.md matrix — creative portfolio row)
**Astro 7 + Tailwind v4 + GSAP 3.13 (SplitText/ScrollTrigger) + Lenis + three (islands only).**
TypeScript strict. Scaffold: `npm create astro@latest -- --template minimal --typescript strict`
→ `npx astro add tailwind` → `npm i gsap lenis three`.
Why: editorial sections ship ZERO JS (Astro islands), motion/3D load only where used; kills the
CRA bundle problem structurally. Budget: ≤250KB JS gzip total; three (~150KB) shared by the two
3D islands via one chunk.

## 2 · DIRECTION (architect-decided)
- **Concept — one story, "Night Flight":** the dragon is the protagonist and the scroll is the
  flight. Every section is a beat; the dragon's position/behavior is the connective tissue
  (this was v1's missing composition, now designed first).
- **Beats:** 0 Ignition (preloader ≤1.2s, counter + curtain) → 1 The Encounter (hero: display
  name + dragon meets you) → 2 The Work (about/experience/projects; dragon banks away and
  leaves you with the type) → 3 The Inventory (skills, quietest beat, thin ember thread only)
  → 4 The Flight (climax: pinned tunnel gallery — photos orbit a volumetric ember beam) →
  5 The Landing (contact: dragon perches, wings fold, eyes toward the copy).
- **Palette:** canvas `#0B0B10` (night, hint of blue) · surface `#14141B` · line
  `rgba(255,255,255,0.09)` · text `#F4F3F0` / muted `rgba(244,243,240,0.60)` · ONE accent
  ember `#E5484D` (hover `#FF6B5E`) · acid green `#57E389` exists ONLY as dragon eyes.
- **Type:** Fraunces (display; 550 titles, 700 hero-only) + Manrope (workhorse). Scale:
  display `clamp(3.5rem,13vw,10.5rem)` · section-title `clamp(2.5rem,5vw,4.5rem)/550` ·
  lede `clamp(1.25rem,1.8vw,1.5rem)/400` · eyebrow 12px/600/0.2em · meta 13px/550 · body 16-17px.
  Heading grammar: short labels + lede paragraphs; one sentence-close at Contact.
- **Motion dial: 3** (full studio) — but governed by the beat table: one owner per fold.
- **Signature moment:** the scroll-flying dragon (single GSAP scrub timeline with named
  waypoints driving the three island). The tunnel is the climax *within* the story, not a
  second signature.

## 3 · ARCHITECT
Single route `/`. Astro pages/sections as `.astro` components (zero-JS): Hero, About,
Experience, Projects, Skills, Contact, Footer. Islands (client:load/visible):
`DragonFlight` (three; one scene, waypoint-driven), `TunnelGallery` (three; mounts
client:visible, capability-gated, marquee fallback), `OverlayMenu` (a11y contract),
`Cursor` (pointer:fine), `Preloader` (session-gated), `MotionBoot` (Lenis + GSAP init, one
module). Content: typed TS data module (port of portfolioData). Fonts: self-hosted via
fontsource (Fraunces + Manrope) — no Google CDN.
Folder per stack-verdict Astro recipe. Assets carried: gallery/, models/, night-fury SVG.

## 4 · LIBRARIES (pinned per references)
gsap 3.13 (core+SplitText+ScrollTrigger, free) · lenis 1.3.x · three 0.185.x ·
@fontsource-variable/fraunces + @fontsource-variable/manrope. No component libs (no product UI).
Garnish budget: ONE — film grain (CSS feTurbulence, free).

## 5 · BUILD ORDER (fixed)
scaffold → tokens (@theme) → layout shell (header/overlay/footer) → sections with real copy →
motion layer (Lenis, SplitText hero, section reveals, dragon waypoints) → islands (dragon,
tunnel) → micro-interactions → grain garnish → verify.
Quality gates from web-alive: every effect reduced-motion-safe, split-text aria, marquee dupes
aria-hidden, menu contract, transform/opacity only, preloader tied to real readiness.

## 6 · VERIFY GATE
anti-patterns lint pass · reduced-motion complete · keyboard-only pass · console clean ·
LCP budget (preloader ≤1.2s) · DPR clamp + resize on canvases · `astro build` + `tsc` clean ·
392/768/1440 walkthrough · do-not-regress vs v1: everything in docs/design-brief.md's
do-not-regress list applies to v2 as its quality floor.

## Execution ledger
- [x] E1 scaffold + tokens + shell (branch v2-night-flight)
- [x] E2 sections + content port (7 sections + Footer wired into index.astro, real copy from portfolio.ts)
- [x] E3 motion layer + preloader/menu/cursor islands (boot script in Base.astro: initMotion → preloader → hero → section-reveals → overlay-menu → cursor; overlay #overlay-menu sibling of main/footer, .preloader markup; a11y contract verified open/Esc/focus-return)
- [x] E4 dragon island (waypoint flight; gated + lazy-imported so three stays off reduced-motion/low-end; WAYPOINTS retuned to measured geometry — exit 0.21≈About-end, unpin trio hinged on 0.865)
- [x] E5 tunnel island (climax; gate-then-lazy IO in Journeys.astro; pin + ember-beam scrub + captions verified)
- [x] E6 verify gate + budget audit (astro build + check clean; full Playwright walkthrough + reduced-motion pass done; budget 244 KiB, ONE three chunk — final sign-off/commit left to user) — after fix wave (D1 title clamp, D2 skip-link, D3 tap targets, D4 hero word-split, D5 focus ring re-verified in-browser; build + check still clean)
