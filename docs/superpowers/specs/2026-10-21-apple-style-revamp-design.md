# Portfolio Revamp — Plan

**Project:** vandanpatel.me — complete revamp, current Night Fury site preserved
**Date:** 2026-10-21
**Status:** approved 2026-10-21 — Fanatics detail default approved; all resume metrics publishable

---

## 1. Intent

The site's audience has changed. It was built as a personal, atmospheric creative-studio
piece (Night Fury / dragon flight / tunnel gallery). It now needs to work for **recruiters
skimming for 30 seconds** and **engineers digging for 10 minutes**, timed against a
December 2026 graduation and an active job search.

Success = one site that rewards a fast skim and a slow read, with depth that goes four
levels and stays worth clicking at every level.

Current site is kept, intact and deployable, at `/archive/night-fury` and on git tag
`v1-night-fury`.

---

## 2. Design direction

### References, and what each one actually contributes

| Reference | What we take | What we don't |
|---|---|---|
| **Apple** | Depth hierarchy, one-idea-per-screen, huge product type, scroll-paced explanation, spec pages that are plain tables | Photography-led pages (we have no photography), the white gallery feel everywhere |
| **Linear** | Near-black canvas, "Fig 0.1" figure plates, product UI *as* the imagery, tight mono metadata, restraint | The app-chrome density — a portfolio needs more air |
| **Cluely** | Confident one-line claims, stat rows (12+ / 300ms / 95%), short copy, FAQ at rest | The electric-gradient glow, the hype register |
| **Palantir** | Austere monochrome, technical seriousness, institutional tone — the register the Fanatics page needs | Government-portal density and coldness by default |
| **ElevenLabs** | Evidence density: code blocks, metric callouts, model timelines, logo proof | Section sprawl (the homepage is 12 screens) |

### The synthesis

**Dark, near-monochrome editorial, carried by artifacts rather than screenshots.**
Apple's spatial discipline over Linear's canvas, with Cluely's claim-then-prove rhythm and
Palantir's technical register on the deep pages.

This is also the **Editorial Premium** mode of the Vandan UI System, so the token layer
comes from a system that already exists rather than being invented here.

### Hard rule: no fake screenshots

There is no product photography and there never will be for Fanatics. So the imagery
system is three honest layers:

1. **Generated covers.** Each project's cover graphic is derived from its own numbers
   (44 routes, 20 tables, 122 tests, 82,000 records at 37 ms) rendered as type, grid, or
   field. Abstract by construction — never mistakable for a capture.
2. **Coded schematics + real artifacts.** Browser-chrome frames containing layout built in
   HTML/CSS, labelled "schematic". Where code is public, real snippets, real test output,
   real terminal traces. Where it isn't, architecture diagrams.
3. **Motion that explains.** The request path drawing itself, the recovery bar filling, the
   thread pool servicing work. Motion carries the explanation, never decoration.

Nothing presented in a way that would make an engineer say "is that the actual UI?" and
get a yes that isn't true.

### My calls (change any of these)

- **Dark-first.** References are overwhelmingly dark; Vandan system is dark-first. L3
  engineering pages **invert to light** (`#F5F5F7` / `#1D1D1F`) like Apple tech-spec
  sheets — the inversion is the signal that you've gone into the engine room.
- **One signature accent: signal red** (`#FF4438`), carried over from the Night Fury
  identity but demoted to functional use only — active nav, link hover, one highlighted
  metric per page, the archive link. The dragon is gone; one red thread survives.
- **Type: Geist Sans + Geist Mono.** Mono is doing real work here (figure captions, specs,
  code, metadata), which is the Linear/Palantir move. Drop Fraunces and Manrope.
- **Keep Astro 7 + Tailwind 4**, keep GSAP + Lenis (already installed). Drop three.js from
  the main experience; it survives only on the archive route.
- **No new heavy dependencies.** No CMS, no animation library swap, no component library.

---

## 3. Structure — four levels

```
L0  /                                   landing hub
L1  /work                               project index
    /about                              story, timeline, values
    /contact                            contact + resume
L2  /work/fanatics                      case study — scroll story
    /work/mfp-coach
    /work/transit-ledger
    /work/mint-game-hub
    /work/[slug] ×6                     supporting projects (lighter template)
    /about/experience                   five roles, timeline
L3  /work/[slug]/engineering            engineering deep page
    /about/experience/fanatics          role deep dive
    /resume                             print-optimised resume route

    /archive/night-fury                 preserved current site (unlisted)
    /404
```

Depth rule: **every level adds something the level above could not hold.** L1 is a claim
and a number. L2 is the story and the evidence. L3 is the decisions, the tradeoffs, the
things that broke, and the things that are still wrong.

### L0 — Landing

1. Thin blurred nav: name mark, Work / About / Notes-less, Resume pill.
2. Hero: name + one-line positioning ("Software engineer building production systems —
   React to Elixir to AWS"). One motion: masked line reveal, 700 ms, 80 ms stagger.
3. Proof strip: Fanatics · SUNY Oswego · 4 shipped products · 380+ tests. Mono, 12 px.
4. Four tiles: Work / Experience / About / Contact. Large type, arrow, hover lift, no icons.
5. Selected work: two flagship rows, generated cover, one-line claim each.
6. Numbers band: 82k records at 37 ms · 36.5% data recovered · 44 routes · 102 tests.
7. Footer: sitemap, GitHub, LinkedIn, email, "Built with Astro".

### L1 — Work index

- Four flagship projects as wide editorial rows: index number (`01`), name, one-line
  claim, stack in mono, arrow. Hover reveals a generated cover at low opacity.
- Six supporting projects as a compact table: name / stack / year / link. No cards.
- One line of context at the top, not a paragraph.

### L2 — Case study (template)

Sticky section nav, then:

1. **Hero** — `01` · Fanatics · role/dates/surface, one claim, one number.
2. **The brief** — three sentences maximum. What existed, what was missing.
3. **The build** — scroll-paced beats, one idea per screen. Diagram assembles; schematic
   plate appears with a figure caption; code artifact enters from below.
4. **Evidence** — metric callouts that count up once, sourced from the resume numbers.
5. **What broke** — the honest section. Every case study has one.
6. **Next** — next project, plus "Read the engineering notes →" for L3.

### L3 — Engineering page (light inversion)

- Spec table (Apple tech-spec style): stack, surface, scale, tests, constraints.
- Numbered decision records: context / decision / consequence / what I'd do differently.
- Failure modes and guardrails (e.g. the compile-time read-only repository, the fail-closed
  security pipeline, the cent-remainder allocation).
- Open problems — what's unfinished, stated plainly.
- Dense, monospace, no marketing voice, no motion beyond link states.

---

## 4. Content model

`master_resume.json` is the source of truth. Convert to Astro content collections so pages
are generated, not hand-copied:

```
src/content.config.ts        zod schemas: projects, roles, metrics, figures
src/content/projects/*.md    4 flagship + 6 supporting (frontmatter = facts, body = narrative)
src/content/roles/*.md       5 work entries
src/content/site.ts          name, positioning line, links, proof strip
```

Facts live in frontmatter (dates, stack, metrics, urls); narrative lives in the body. The
resume route and the landing numbers both read from the same collection, so a number
changes in one place.

**Copy voice:** short declarative sentences. Claim, then evidence. No "passionate",
"seamless", "leverage", "AI-powered". Numbers over adjectives. First person, past tense,
calm.

---

## 5. Design tokens

```css
--bg: #050506;  --surface-1: #0B0B0C;  --surface-2: #121214;
--text-1: #F5F5F7;  --text-2: #A1A1AA;  --text-3: #71717A;
--border: rgba(255,255,255,.08);  --border-strong: rgba(255,255,255,.14);
--signal: #FF4438;
--light-bg: #F5F5F7;  --light-surface: #FFFFFF;  --light-text: #1D1D1F;
```

Type scale (fluid): display `clamp(2.75rem, 7vw, 7rem)`, h2 `clamp(2rem, 4vw, 3.5rem)`,
h3 1.25rem, body 1.0625rem/1.6, caption 0.75rem mono uppercase `0.08em` tracking.
Display tracking `-0.04em`. Line length capped at 68ch.
Radii: tiles 20 px, plates 16 px, pills 999 px.
Rhythm: 160 px between sections desktop, 96 px mobile, 12-col grid, 1280 px max.

Motion tokens: hover 140 ms, page transition 220 ms, reveal 700 ms,
easing `cubic-bezier(.16,1,.3,1)`. `prefers-reduced-motion` removes all of it.

---

## 6. Preservation of the current site

1. Commit everything currently uncommitted (the working tree has modified Hero, Base,
   index, global.css, Footer, plus untracked dragon components).
2. Tag `v1-night-fury`. `main` becomes the frozen, deployable snapshot.
3. Branch `revamp/apple-v2` — all revamp work happens there. `main` is never touched again
   during the revamp.
4. The v1 page moves to `/archive/night-fury`, unlisted but reachable, so the old
   experience survives on the live site as a link in the footer.
5. Dragon assets stay in `public/` and load only on that route (route-level JS, no cost to
   the main experience). If bundle weight becomes a problem, they move to `/_v1/`.

Nothing is deleted, nothing is overwritten.

---

## 7. Phases

Each phase ends in something deployable.

| Phase | Work | Done when |
|---|---|---|
| **P0 Preserve** | Commit, tag, branch, archive route | `v1-night-fury` exists; old site reachable |
| **P1 Foundation** | Content collections from resume, tokens, fonts, base layout, nav, footer, 404 | Empty shell looks right |
| **P2 Landing** | Hero, proof strip, tile grid, selected work, numbers band | `/` is shippable |
| **P3 Work index** | Flagship rows, supporting table, generated covers | `/work` is shippable |
| **P4 Case study template + Fanatics** | L2 template, scroll beats, figure plates, code artifacts | `/work/fanatics` is the reference build |
| **P5 Remaining case studies** | MFP Coach, Transit Ledger, MINT, plus 6 light pages | `/work` fully populated |
| **P6 L3 engineering** | Light-inversion template + Fanatics + MFP Coach deep pages | Depth proven |
| **P7 About / Experience / Contact / Resume** | Role pages, print route, contact | Whole sitemap complete |
| **P8 Motion + audit** | Full motion pass, a11y, perf, reduced motion, cross-browser | Lighthouse ≥ 95 across the board |

Fanatics goes first because it's the strongest story and it forces the template to handle
the hardest case (internal work, no visuals, dense technical detail). Everything after it
gets easier.

---

## 8. Verification

Per phase:
- `npm run build` and `npm run check` clean.
- Keyboard-only pass on every route: nav, tabs, links, focus rings visible.
- `prefers-reduced-motion` pass: no scroll effects, no reveals, content fully present.
- Lighthouse ≥ 95 performance / accessibility / best-practices / SEO on `/`, `/work`,
  one case study.
- JS per route under 60 KB gzipped; GSAP lazy-loaded only where used.
- 360 px, 768 px, 1440 px, 2560 px.
- Screen-reader pass on the landing and one case study.

---

## 9. Non-goals

- No blog / notes section (can be added later; the route is reserved).
- No user-facing light/dark toggle — the light inversion is a design decision, not a setting.
- No contact form backend — mailto plus copy-to-clipboard.
- No CMS.
- No 3D on the main experience.
- No analytics unless asked.

## 10. Anti-goals — what would make this a failure

- Reads as an Apple clone rather than a portfolio with Apple's discipline.
- A tile grid of identical cards with icons — the exact thing the references avoid.
- Copy that sounds like a SaaS landing page.
- Motion that's impressive for three seconds and janky for the rest of the scroll.
- A four-level structure where L3 is a thinner version of L2.
- Anything that looks like a screenshot of software that wasn't shown.

---

## 11. Open items

**Resolved (2026-10-21):**
1. ~~Fanatics naming and detail~~ → **Default approved.** Keep the company name; describe
   the approach and the harmless specifics (Elixir, Bedrock, SigV4, the compile-time
   read-only repository). No internal endpoint names, team names, or system maps.
2. ~~Metrics availability~~ → **All resume metrics are publishable as-is.**

**My calls to verify:**
3. Signal red as the single accent, or something else.
4. Dark-first with light L3 inversion, versus light-first throughout.
5. Geist Sans + Geist Mono replacing Fraunces + Manrope.
6. Where the site deploys today (no `netlify.toml` / `vercel.json` / Actions workflow in
   the repo) — will confirm in P0 so the revamp ships the same way.
