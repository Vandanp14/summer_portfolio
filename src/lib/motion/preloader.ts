/**
 * preloader.ts — Beat 0 "Ignition"
 * --------------------------------
 * A 0→100 tabular counter behind an opaque gate, then a curtain lift into the
 * hero. Completion is tied to REAL readiness (document.fonts.ready + hero image
 * decode) with a HARD CAP so the hero is never held hostage.
 *
 * Budget (SITE_PLAN §2 / task contract — tighter than v1's ~1.77s):
 *   opaque gate ≤ 0.72s  +  curtain 0.46s  =  ≤ 1.18s TOTAL  (< 1.2s hard cap).
 *   `done` resolves at 60% of the curtain lift so the hero reveal OVERLAPS the
 *   rising curtain (choreography §2a "hero re-choreographs on arrival"), not
 *   after it.
 *
 * Guards:
 *   - Once per session (sessionStorage): second load skips straight to content.
 *   - Reduced motion: resolves immediately, renders NO UI, no motion.
 *
 * Motion values (web-alive/motion-taste):
 *   - Curtain lift: `power3.inOut` (§1 #4 "studio curve" cubic-bezier(0.76,0,
 *     0.24,1), THE curtain/menu ease), dur 0.46s (§2 curtain band 500–900ms,
 *     pulled tight to honor the 1.2s total).
 */
import { gsap } from "gsap";

export interface PreloaderOptions {
  /** Element written with the counter value. Default `[data-preloader-count]`. */
  countSelector?: string;
  /** Image to await `decode()` on (the hero art). Default `[data-preloader-decode]`. */
  decodeSelector?: string;
  /** sessionStorage key for the once-per-session guard. Default `nf:introSeen`. */
  sessionKey?: string;
}

export interface PreloaderHandle {
  /** Resolves at 60% of the curtain lift — feed this to `mountHeroReveal`. */
  done: Promise<void>;
  destroy(): void;
}

const COUNT_DUR = 700; // counter beat — completes inside the opaque gate
const GATE_CAP = 720; // opaque gate hard cap (fonts.ready usually beats it)
const CURTAIN_MS = 460; // curtain lift
const REVEAL_AT = 0.6; // hero hand-off at 60% of the lift

const prefersReducedMotion = (): boolean =>
  typeof window.matchMedia === "function" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const easeInOut = (x: number): number =>
  x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;

export function mountPreloader(el: Element, opts: PreloaderOptions = {}): PreloaderHandle {
  const countSelector = opts.countSelector ?? "[data-preloader-count]";
  const decodeSelector = opts.decodeSelector ?? "[data-preloader-decode]";
  const sessionKey = opts.sessionKey ?? "nf:introSeen";
  const host = el as HTMLElement;
  const countEl = host.querySelector<HTMLElement>(countSelector);

  let resolveDone!: () => void;
  const done = new Promise<void>((resolve) => {
    resolveDone = resolve;
  });

  const readSeen = (): boolean => {
    try {
      return window.sessionStorage.getItem(sessionKey) === "1";
    } catch {
      return false;
    }
  };
  const markSeen = (): void => {
    try {
      window.sessionStorage.setItem(sessionKey, "1");
    } catch {
      /* storage blocked — intro simply plays each load */
    }
  };

  const hideHost = (): void => {
    host.style.display = "none";
    host.setAttribute("hidden", "");
    host.setAttribute("aria-hidden", "true");
  };

  // ---- Skip path: reduced motion or already seen → no UI, resolve now ----
  if (prefersReducedMotion() || readSeen()) {
    hideHost();
    resolveDone();
    return { done, destroy: () => {} };
  }

  host.setAttribute("aria-hidden", "true"); // decorative; the counter is not read out

  let rafId = 0;
  let capId = 0;
  let revealId = 0;
  let curtain: gsap.core.Tween | null = null;
  let finished = false;

  const setCount = (value: number): void => {
    if (countEl) countEl.textContent = String(value);
  };

  const finish = (): void => {
    if (finished) return;
    finished = true;
    if (rafId) cancelAnimationFrame(rafId);
    if (capId) clearTimeout(capId);
    markSeen(); // only on real completion
    setCount(100);

    // Curtain lift. Hero hand-off fires at 60% of the lift (overlap).
    revealId = window.setTimeout(resolveDone, CURTAIN_MS * REVEAL_AT);
    curtain = gsap.to(host, {
      yPercent: -100,
      duration: CURTAIN_MS / 1000,
      ease: "power3.inOut", // studio curtain curve, motion-taste §1 #4
      onComplete: hideHost,
    });
  };

  // Counter 0→100 over COUNT_DUR.
  const start = performance.now();
  const counterDone = new Promise<void>((resolve) => {
    const tick = (now: number): void => {
      const progress = Math.min((now - start) / COUNT_DUR, 1);
      setCount(Math.round(easeInOut(progress) * 100));
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        resolve();
      }
    };
    rafId = requestAnimationFrame(tick);
  });

  const fontsReady: Promise<unknown> =
    typeof document.fonts !== "undefined" ? document.fonts.ready : Promise.resolve();

  const poster = document.querySelector(decodeSelector);
  const posterDecode: Promise<unknown> =
    poster instanceof HTMLImageElement && typeof poster.decode === "function"
      ? poster.decode().catch(() => undefined)
      : Promise.resolve();

  // Whichever comes first: everything ready, or the hard cap.
  Promise.all([counterDone, fontsReady, posterDecode]).then(finish, finish);
  capId = window.setTimeout(finish, GATE_CAP);

  return {
    done,
    destroy: () => {
      if (rafId) cancelAnimationFrame(rafId);
      if (capId) clearTimeout(capId);
      if (revealId) clearTimeout(revealId);
      curtain?.kill();
    },
  };
}
