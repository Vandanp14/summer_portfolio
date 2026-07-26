/**
 * section-reveals.ts — Beats 2–6 scroll entrances
 * ------------------------------------------------
 * Two coordinated reveals, both fire-ONCE (never re-trigger on scroll-back,
 * anti-patterns #6):
 *  1. A batched rise+fade for content blocks — ONE ScrollTrigger.batch drives a
 *     capped-stagger cascade per group (not one trigger per element = the drip;
 *     choreography §2b, anti-patterns #18).
 *  2. A SplitText line-mask on section titles (the short-label h2s) — each label
 *     rises out of an overflow mask when its section enters (kinetic-text §1.7).
 *
 * has-js CSS contract (documented in README-integration.md, MUST ship):
 *   html.has-js [data-reveal]       { opacity: 0; transform: translateY(24px); }
 *   html.has-js [data-reveal-title] { visibility: hidden; }
 *   @media (prefers-reduced-motion: reduce) {
 *     html.has-js [data-reveal]       { opacity: 1; transform: none; }
 *     html.has-js [data-reveal-title] { visibility: visible; }
 *   }
 * With NO JS the `.has-js` class is never added → content is fully visible.
 * This is the "content is NEVER invisible without JS" guarantee.
 *
 * Motion values (web-alive/motion-taste):
 *  - Blocks: dur 0.6s (§2 element entrance 400–700ms), `power2.out`/expo family
 *    (§1 #1 ease-out-expo, the workhorse reveal), travel y 24px (§4), cascade
 *    capped `stagger.amount: 0.3` (§3 cap rule; choreography §2b uses amount).
 *  - Title lines: dur 0.8s, `power4.out` (§2 hero band + §1 #2), stagger 0.1
 *    per line (§3 per-line 80–150ms; short labels are usually one line).
 *  - start "top 85%" so content reveals comfortably on-screen (choreography §2b).
 */
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

export interface SectionRevealsOptions {
  /** Selector for section title labels to line-mask. Default `[data-reveal-title]`. */
  titleSelector?: string;
}

export interface SectionRevealsHandle {
  destroy(): void;
}

const prefersReducedMotion = (): boolean =>
  typeof window.matchMedia === "function" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function mountSectionReveals(
  selector: string = "[data-reveal]",
  opts: SectionRevealsOptions = {}
): SectionRevealsHandle {
  const titleSelector = opts.titleSelector ?? "[data-reveal-title]";

  // Reduced motion: do nothing. The has-js CSS contract above reveals all
  // content statically, so there is nothing to animate and nothing to hide.
  if (prefersReducedMotion()) {
    return { destroy: () => {} };
  }

  gsap.registerPlugin(ScrollTrigger, SplitText);

  const batchTriggers: ScrollTrigger[] = ScrollTrigger.batch(selector, {
    start: "top 85%",
    once: true,
    onEnter: (batch) => {
      gsap.to(batch, {
        opacity: 1,
        y: 0,
        duration: 0.6,
        ease: "expo.out",
        stagger: { amount: 0.3, from: "start" },
        overwrite: true,
      });
    },
  });

  // ---- Section-title line-mask reveals (split after fonts for correct lines) ----
  const splits: SplitText[] = [];
  const titleTriggers: ScrollTrigger[] = [];
  let cancelled = false;

  const fontsReady: Promise<unknown> =
    typeof document.fonts !== "undefined" ? document.fonts.ready : Promise.resolve();

  fontsReady.then(() => {
    if (cancelled) return;
    gsap.utils.toArray<HTMLElement>(titleSelector).forEach((el) => {
      const split = SplitText.create(el, {
        type: "lines",
        linesClass: "reveal-line",
        mask: "lines",
        aria: "auto",
      });
      splits.push(split);
      el.style.visibility = "visible"; // clear the has-js pre-hide; mask now hides the lines
      gsap.set(split.lines, { yPercent: 110 });
      titleTriggers.push(
        ScrollTrigger.create({
          trigger: el,
          start: "top 85%",
          once: true,
          onEnter: () => {
            gsap.to(split.lines, {
              yPercent: 0,
              duration: 0.8,
              ease: "power4.out",
              stagger: 0.1,
            });
          },
        })
      );
    });
  });

  return {
    destroy: () => {
      cancelled = true;
      batchTriggers.forEach((t) => t.kill());
      titleTriggers.forEach((t) => t.kill());
      splits.forEach((s) => s.revert());
    },
  };
}
