/**
 * motion-boot.ts — NIGHT FLIGHT motion foundation
 * ------------------------------------------------
 * The single Lenis + GSAP init for the whole site. Everything else (hero,
 * section reveals, overlay menu) is layered on top of the handle this returns.
 *
 * Contracts baked in:
 *  - ONE rAF loop: Lenis is driven from `gsap.ticker`, never a second
 *    requestAnimationFrame (scroll-storytelling §4.1). `lagSmoothing(0)` keeps
 *    any scrubbed ScrollTrigger exact.
 *  - Reduced motion: no Lenis at all (returns `lenis: null`); the page uses
 *    native scroll. Anchor jumps still work, just instantly.
 *  - Anchor smooth-scroll helper with a header offset that CANNOT repeat v1's
 *    bug: `lenis.start()` is called BEFORE `lenis.scrollTo()` so a menu-open
 *    `lenis.stop()` (scroll-lock) can never silently swallow the jump. This is
 *    the do-not-regress "Overlay nav navigation fix (Lenis start() before
 *    scrollTo)".
 *  - `--scroll-progress` writer on :root, rAF-throttled, ALWAYS on (even under
 *    reduced motion) so any consumer (the dragon waypoint island, a progress
 *    bar) can read page progress without its own scroll loop.
 *
 * Motion values (web-alive/motion-taste):
 *  - Lenis glide easing = the documented Lenis default expo-style curve
 *    (scroll-storytelling §4.1 verbatim).
 *  - Anchor scrollTo easing = the same curve; duration 1.05s (curtain/large-
 *    surface band, motion-taste §2 "curtain / full-screen … 500–900ms" is for
 *    UI surfaces; a full-page scroll is a deliberate travel, kept ~1s).
 */
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import type { LenisOptions } from "lenis";

export interface InitMotionOptions {
  /** Fixed header used to offset anchor scrolls. Default `.site-header`. */
  headerSelector?: string;
  /** Extra gap below the header when landing on an anchor (px). Default 12. */
  headerGap?: number;
  /** Delegated anchor selector for smooth in-page links. Default `a[href^="#"]`. */
  anchorSelector?: string;
  /** CSS custom property written on :root. Default `--scroll-progress`. */
  progressVar?: string;
  /** Extra Lenis options merged over the house defaults. */
  lenisOptions?: LenisOptions;
}

export interface MotionHandle {
  /** The live Lenis instance, or `null` under reduced motion. */
  lenis: Lenis | null;
  /** Smooth-scroll to an element or selector, header-offset aware + bug-safe. */
  scrollTo(target: string | Element): void;
  /** Resume smooth scroll (proxy to Lenis; no-op when null). */
  start(): void;
  /** Pause smooth scroll for scroll-lock (proxy to Lenis; no-op when null). */
  stop(): void;
  /** Tear everything down (ticker callback, listeners, Lenis). */
  destroy(): void;
}

const prefersReducedMotion = (): boolean =>
  typeof window.matchMedia === "function" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Lenis' documented default glide curve (scroll-storytelling §4.1). */
const GLIDE = (t: number): number => Math.min(1, 1.001 - Math.pow(2, -10 * t));

export function initMotion(opts: InitMotionOptions = {}): MotionHandle {
  const headerSelector = opts.headerSelector ?? ".site-header";
  const headerGap = opts.headerGap ?? 12;
  const anchorSelector = opts.anchorSelector ?? 'a[href^="#"]';
  const progressVar = opts.progressVar ?? "--scroll-progress";

  const reduced = prefersReducedMotion();
  const root = document.documentElement;

  gsap.registerPlugin(ScrollTrigger);

  let lenis: Lenis | null = null;
  let tickerCallback: ((time: number) => void) | null = null;
  let unsubscribeScroll: (() => void) | null = null;

  if (!reduced) {
    lenis = new Lenis({
      duration: 1.1,
      easing: GLIDE,
      ...opts.lenisOptions,
    });

    // ScrollTrigger reads Lenis' smoothed position.
    unsubscribeScroll = lenis.on("scroll", ScrollTrigger.update);

    // ONE rAF loop for both libraries (GSAP time is seconds → Lenis wants ms).
    tickerCallback = (time: number) => lenis?.raf(time * 1000);
    gsap.ticker.add(tickerCallback);
    gsap.ticker.lagSmoothing(0);
  }

  // ---- Scroll-progress writer (rAF-throttled, always on) ----
  let progressQueued = false;
  const writeProgress = (): void => {
    progressQueued = false;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const y = window.scrollY || window.pageYOffset || 0;
    const progress = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
    root.style.setProperty(progressVar, progress.toFixed(4));
  };
  const queueProgress = (): void => {
    if (!progressQueued) {
      progressQueued = true;
      requestAnimationFrame(writeProgress);
    }
  };
  window.addEventListener("scroll", queueProgress, { passive: true });
  window.addEventListener("resize", queueProgress, { passive: true });
  writeProgress(); // seed the var before first paint of any consumer

  // ---- Header-offset-aware, bug-safe scroll ----
  const resolveTarget = (target: string | Element): Element | null => {
    if (typeof target !== "string") return target;
    if (target === "#" || target === "" || target === "#top") return null; // → top
    const id = target.startsWith("#") ? target.slice(1) : target;
    return document.getElementById(id) ?? document.querySelector(target);
  };

  const headerOffset = (): number => {
    const header = document.querySelector<HTMLElement>(headerSelector);
    return (header ? header.offsetHeight : 0) + headerGap;
  };

  const scrollTo = (target: string | Element): void => {
    const el = resolveTarget(target);
    const offset = headerOffset();

    if (lenis) {
      // BUG-SAFE ORDER (do-not-regress): start() first so that if the overlay
      // menu still has Lenis stopped for its scroll-lock, the jump is NOT
      // swallowed; and so a later menu-close start() is a harmless no-op that
      // cannot reset/kill this scroll animation. scrollTo() MUST be last.
      lenis.start();
      if (el) {
        lenis.scrollTo(el as HTMLElement, { offset: -offset });
      } else {
        lenis.scrollTo(0);
      }
      return;
    }

    // Reduced motion / no Lenis: honor the offset with a native jump.
    const behavior: ScrollBehavior = reduced ? "auto" : "smooth";
    if (el) {
      const y = el.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top: y, behavior });
    } else {
      window.scrollTo({ top: 0, behavior });
    }
  };

  // Delegated smooth scroll for every in-page anchor. Respects any handler that
  // already called preventDefault (e.g. the overlay menu drives its own links).
  const onAnchorClick = (event: MouseEvent): void => {
    if (event.defaultPrevented) return;
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }
    const anchor = (event.target as Element | null)?.closest<HTMLAnchorElement>(anchorSelector);
    if (!anchor) return;
    const href = anchor.getAttribute("href");
    if (!href || !href.startsWith("#")) return;
    const el = resolveTarget(href);
    if (href !== "#" && href !== "#top" && !el) return; // let real 404 anchors fall through
    event.preventDefault();
    scrollTo(href);
  };
  document.addEventListener("click", onAnchorClick);

  return {
    lenis,
    scrollTo,
    start: () => lenis?.start(),
    stop: () => lenis?.stop(),
    destroy: () => {
      document.removeEventListener("click", onAnchorClick);
      window.removeEventListener("scroll", queueProgress);
      window.removeEventListener("resize", queueProgress);
      if (unsubscribeScroll) unsubscribeScroll();
      if (tickerCallback) gsap.ticker.remove(tickerCallback);
      lenis?.destroy();
      lenis = null;
      root.style.removeProperty(progressVar);
    },
  };
}
