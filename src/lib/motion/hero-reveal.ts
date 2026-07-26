/**
 * hero-reveal.ts — Beat 1 "The Encounter"
 * ---------------------------------------
 * SplitText character stagger on the display NAME (the one star of the fold,
 * choreography Law 1) with a choreographed follow-through: eyebrow → title →
 * lede → CTAs → meta, each entering in the name's slipstream (Law 2/3), all
 * rising on one axis (Law 4).
 *
 * Hard rules:
 *  - Split ONLY after `document.fonts.ready` AND the preloader's `startSignal`
 *    resolves, so SplitText measures the real webfont (no FOUT re-wrap) and the
 *    name emerges from under the lifting curtain (kinetic-text §1.1 a11y rule 2).
 *  - a11y: SplitText 3.13 `aria: "auto"` puts the readable name on the container
 *    and hides the per-char spans; we ALSO set `aria-label` manually as a belt-
 *    and-braces fallback (kinetic-text a11y rule 1).
 *  - Reduced motion: everything visible instantly, zero motion, no split.
 *  - Total choreographed sequence ≈ 1.33s (< 1.4s budget; choreography §4B).
 *
 * Motion values (web-alive/motion-taste):
 *  - Name chars — STAR: dur 0.8s, `power4.out` (§2 "Hero statement 700–1100ms" +
 *    §1 #2 ease-out-quint/power4.out); rise `yPercent: 110` (char idiom,
 *    kinetic-text §1.1); char cascade capped via `stagger.amount: 0.45`
 *    (§3 cap rule "~600–900ms regardless of count", 25ms/char sweet spot).
 *  - Follow-through — SUPPORT: dur 0.45–0.55s (§2 "element entrance 400–700ms"),
 *    `power3.out` (§1 #3 ease-out-quart), travel `y: 24px` (§4 20–60 default,
 *    kept low per anti-patterns #4 8–24 band).
 */
import { gsap } from "gsap";
import { SplitText } from "gsap/SplitText";

export interface HeroRevealOptions {
  /** Resolves when the preloader curtain hands off (see preloader.ts `done`). */
  startSignal: Promise<void>;
}

export interface HeroRevealHandle {
  destroy(): void;
}

const prefersReducedMotion = (): boolean =>
  typeof window.matchMedia === "function" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const list = (root: Element, selector: string): HTMLElement[] =>
  Array.from(root.querySelectorAll<HTMLElement>(selector));

export function mountHeroReveal(
  heroEl: Element,
  opts: HeroRevealOptions
): HeroRevealHandle {
  const nameEl = heroEl.querySelector<HTMLElement>('[data-hero="name"]');
  const eyebrow = list(heroEl, '[data-hero="eyebrow"]');
  const title = list(heroEl, '[data-hero="title"]');
  const lede = list(heroEl, '[data-hero="lede"]');
  const ctas = list(heroEl, '[data-hero="cta"]');
  const meta = list(heroEl, '[data-hero="meta"]');
  const followGroups: HTMLElement[] = [...eyebrow, ...title, ...lede, ...ctas, ...meta];

  // Manual aria fallback — mirrors SplitText's aria:"auto", present even before
  // (or if) the split runs, so a screen reader always hears the whole name.
  if (nameEl && !nameEl.getAttribute("aria-label")) {
    nameEl.setAttribute("aria-label", (nameEl.textContent ?? "").trim());
  }

  // ---- Reduced motion: reveal everything instantly, no split, no motion ----
  if (prefersReducedMotion()) {
    if (nameEl) gsap.set(nameEl, { clearProps: "all", autoAlpha: 1 });
    if (followGroups.length) gsap.set(followGroups, { clearProps: "all", autoAlpha: 1 });
    return { destroy: () => {} };
  }

  gsap.registerPlugin(SplitText);

  // Pre-set start states synchronously (the preloader curtain covers the hero
  // during this window, so there is no flash — anti-patterns #9).
  if (nameEl) gsap.set(nameEl, { autoAlpha: 0 });
  if (followGroups.length) gsap.set(followGroups, { autoAlpha: 0, y: 24 });

  let cancelled = false;
  let split: SplitText | null = null;
  let tl: gsap.core.Timeline | null = null;

  const revealAll = (): void => {
    if (nameEl) gsap.set(nameEl, { autoAlpha: 1 });
    if (followGroups.length) gsap.set(followGroups, { autoAlpha: 1, y: 0 });
  };

  const fontsReady: Promise<unknown> =
    typeof document.fonts !== "undefined" ? document.fonts.ready : Promise.resolve();

  Promise.all([fontsReady, opts.startSignal]).then(() => {
    if (cancelled) return;
    if (!nameEl) {
      revealAll();
      return;
    }

    split = SplitText.create(nameEl, {
      type: "words,chars",
      wordsClass: "hero-word",
      charsClass: "hero-char",
      aria: "auto",
    });
    // Word wrappers are atomic inline-block boxes, so the name can only break at
    // the space between words — never mid-word ("Vandan Pate/l") at 390 (D4).
    gsap.set(split.words, { display: "inline-block" });
    gsap.set(nameEl, { autoAlpha: 1 }); // container visible; chars carry the reveal
    gsap.set(split.chars, { yPercent: 110, autoAlpha: 0 });

    tl = gsap.timeline();

    // 1 · STAR — name chars rise, internally staggered (capped cascade).
    tl.to(
      split.chars,
      {
        yPercent: 0,
        autoAlpha: 1,
        duration: 0.8,
        ease: "power4.out",
        stagger: { amount: 0.45, from: "start" },
      },
      0
    );

    // 2 · Follow-through — each enters 40–70% into the previous level.
    const support = (targets: HTMLElement[], at: number, duration: number, stagger?: number): void => {
      if (!targets.length) return;
      tl!.to(
        targets,
        {
          autoAlpha: 1,
          y: 0,
          duration,
          ease: "power3.out",
          ...(stagger !== undefined ? { stagger } : {}),
        },
        at
      );
    };
    support(eyebrow, 0.1, 0.45);
    support(title, 0.35, 0.55);
    support(lede, 0.5, 0.55);
    support(ctas, 0.62, 0.5, 0.08);
    support(meta, 0.7, 0.45, 0.06);
    // Sequence end ≈ max(0.8 + 0.45, 0.70 + 0.45 + meta stagger) ≈ 1.33s.
  });

  return {
    destroy: () => {
      cancelled = true;
      tl?.kill();
      split?.revert();
      if (nameEl) gsap.set(nameEl, { clearProps: "all" });
      if (followGroups.length) gsap.set(followGroups, { clearProps: "all" });
    },
  };
}
