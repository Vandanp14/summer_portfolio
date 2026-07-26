/**
 * overlay-menu.ts — full-screen studio menu
 * ------------------------------------------
 * Direct port of v1's VERIFIED, keyboard-tested a11y contract (do-not-regress),
 * re-skinned with a clip-path bloom open + item stagger and an IO scroll-spy.
 *
 * A11y contract (unchanged from v1 — "verified twice by independent agents"):
 *   - focus moves INTO the menu on open (first link, next frame);
 *   - Tab is TRAPPED across [toggle + menu links], wrapping BOTH directions;
 *   - Esc closes and RETURNS focus to the toggle;
 *   - the rest of the page (main + footer) is `inert` while open (out of tab
 *     order AND the a11y tree); closed menu is `inert` + `aria-hidden`;
 *   - scroll is locked: Lenis `stop()` when it drives scroll, else body overflow;
 *   - `aria-expanded` on the toggle tracks state.
 *
 * Lenis bug-safety (do-not-regress): nav-link activation calls
 * `motion.scrollTo()` (which does `start()` BEFORE `scrollTo()`) and THEN closes;
 * the close's own `start()` is a harmless no-op that cannot swallow/reset the
 * scroll. The scroll-lock `stop()`/`start()` also route through the boot module.
 *
 * Motion values (web-alive/motion-taste):
 *   - Clip-path bloom: `power3.inOut` (§1 #4 studio curtain curve), dur 0.7s
 *     (§2 "full-screen menu 500–900ms").
 *   - Item stagger: `power4.out` (§1 #2), dur 0.55s, capped `stagger.amount: 0.3`
 *     (§3 per-line 80–150ms, cascade capped ~600–900ms).
 *   - Close: exits are shorter (~0.8× entrance, motion-taste §2 exit row);
 *     `power3.in` accelerate (§1 #7).
 *   - Reduced motion: the bloom/stagger collapse to instant; the a11y contract
 *     is unchanged.
 */
import { gsap } from "gsap";
import type { MotionHandle } from "./motion-boot";

export interface OverlayMenuOptions {
  /** The full-screen menu element. Default `#overlay-menu`. */
  menuSelector?: string;
  /** The toggle button (searched within `headerEl`). Default `[data-menu-toggle]`. */
  toggleSelector?: string;
  /** Background region made inert while open. Default `main`. */
  mainSelector?: string;
  /** Background region made inert while open. Default `footer`. */
  footerSelector?: string;
  /** In-page links inside the menu. Default `a[href^="#"]`. */
  linkSelector?: string;
  /** Items to stagger on open. Default falls back to `linkSelector`. */
  itemSelector?: string;
  /** Sections for the scroll-spy. Default `section[id]`. */
  sectionSelector?: string;
  /** Class + aria-current toggled on the active link. Default `is-active`. */
  activeClass?: string;
  /** The boot handle — used for Lenis stop/start + bug-safe scrollTo. */
  motion?: MotionHandle | null;
}

export interface OverlayMenuHandle {
  destroy(): void;
}

const prefersReducedMotion = (): boolean =>
  typeof window.matchMedia === "function" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const BLOOM_ORIGIN = "92% 6%"; // near the top-right toggle

/** Everything keyboard-reachable inside the menu (so nothing is trapped-out). */
const FOCUSABLE =
  'a[href], area[href], button:not([disabled]), input:not([disabled]), ' +
  'select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function mountOverlayMenu(
  headerEl: Element,
  opts: OverlayMenuOptions = {}
): OverlayMenuHandle {
  const toggleSelector = opts.toggleSelector ?? "[data-menu-toggle]";
  const menuSelector = opts.menuSelector ?? "#overlay-menu";
  const mainSelector = opts.mainSelector ?? "main";
  const footerSelector = opts.footerSelector ?? "footer";
  const linkSelector = opts.linkSelector ?? 'a[href^="#"]';
  const itemSelector = opts.itemSelector ?? "a";
  const sectionSelector = opts.sectionSelector ?? "section[id]";
  const activeClass = opts.activeClass ?? "is-active";
  const motion = opts.motion ?? null;
  const reduce = prefersReducedMotion();

  const toggle = headerEl.querySelector<HTMLElement>(toggleSelector);
  const menu = document.querySelector<HTMLElement>(menuSelector);
  const main = document.querySelector<HTMLElement>(mainSelector);
  const footer = document.querySelector<HTMLElement>(footerSelector);

  if (!toggle || !menu) {
    return { destroy: () => {} }; // nothing to wire up
  }

  const links = (): HTMLAnchorElement[] =>
    Array.from(menu.querySelectorAll<HTMLAnchorElement>(linkSelector));
  const items = (): HTMLElement[] => {
    const found = Array.from(menu.querySelectorAll<HTMLElement>(itemSelector));
    return found.length ? found : links();
  };

  const getFocusable = (): HTMLElement[] =>
    [toggle, ...Array.from(menu.querySelectorAll<HTMLElement>(FOCUSABLE))].filter(
      (el): el is HTMLElement => !!el
    );

  let isOpen = false;
  let previousOverflow = "";
  let anim: gsap.core.Timeline | null = null;
  let focusRaf = 0;

  // ---- Initial CLOSED state ----
  menu.setAttribute("aria-hidden", "true");
  (menu as HTMLElement).inert = true;
  toggle.setAttribute("aria-expanded", "false");
  gsap.set(menu, { autoAlpha: 0 });

  const onKeyDown = (event: KeyboardEvent): void => {
    if (event.key === "Escape") {
      event.preventDefault();
      close();
      return;
    }
    if (event.key !== "Tab") return;
    const focusable = getFocusable();
    if (!focusable.length) return;
    const first = focusable[0]!;
    const last = focusable[focusable.length - 1]!;
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  const open = (): void => {
    if (isOpen) return;
    isOpen = true;
    anim?.kill();

    document.body.classList.add("overlay-open");

    // Scroll-lock via the boot module (Lenis) or the body as a fallback.
    if (motion?.lenis) {
      motion.stop();
    } else {
      previousOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
    }

    if (main) main.inert = true;
    if (footer) footer.inert = true;

    toggle.setAttribute("aria-expanded", "true");
    menu.setAttribute("aria-hidden", "false");
    (menu as HTMLElement).inert = false;
    menu.classList.add("is-open");

    // Make the menu VISIBLE synchronously (visibility:visible) so the focus rAF
    // below always lands on a focusable element. Items animate with `opacity`
    // (not autoAlpha) so they stay visibility:visible = focusable throughout.
    gsap.set(menu, { autoAlpha: 1 });

    if (reduce) {
      gsap.set(menu, { clipPath: "none" });
      gsap.set(items(), { opacity: 1, clearProps: "transform" });
    } else {
      anim = gsap
        .timeline()
        .fromTo(
          menu,
          { clipPath: `circle(0% at ${BLOOM_ORIGIN})` },
          { clipPath: `circle(150% at ${BLOOM_ORIGIN})`, duration: 0.7, ease: "power3.inOut" }
        )
        .fromTo(
          items(),
          { yPercent: 110, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.55,
            ease: "power4.out",
            stagger: { amount: 0.3, from: "start" },
          },
          "-=0.45"
        );
    }

    // Focus into the menu next frame (after it is no longer inert/clipped).
    focusRaf = requestAnimationFrame(() => {
      (links()[0] ?? menu.querySelector<HTMLElement>("a, button"))?.focus();
    });

    document.addEventListener("keydown", onKeyDown);
  };

  const finalizeClosed = (): void => {
    menu.setAttribute("aria-hidden", "true");
    (menu as HTMLElement).inert = true;
    menu.classList.remove("is-open");
    gsap.set(menu, { autoAlpha: 0 });
  };

  const close = (): void => {
    if (!isOpen) return;
    isOpen = false;
    anim?.kill();
    cancelAnimationFrame(focusRaf);
    document.removeEventListener("keydown", onKeyDown);

    // Restore scroll BEFORE anything else (Lenis start() is idempotent).
    if (motion?.lenis) {
      motion.start();
    } else {
      document.body.style.overflow = previousOverflow;
    }
    if (main) main.inert = false;
    if (footer) footer.inert = false;
    document.body.classList.remove("overlay-open");

    toggle.setAttribute("aria-expanded", "false");
    toggle.focus(); // return focus to the toggle

    if (reduce) {
      finalizeClosed();
    } else {
      anim = gsap
        .timeline({ onComplete: finalizeClosed })
        .to(items(), {
          opacity: 0,
          duration: 0.2,
          ease: "power3.in",
          stagger: { amount: 0.12, from: "end" },
        })
        .to(
          menu,
          { clipPath: `circle(0% at ${BLOOM_ORIGIN})`, duration: 0.4, ease: "power3.inOut" },
          "-=0.1"
        );
    }
  };

  const onToggleClick = (): void => {
    if (isOpen) close();
    else open();
  };

  // Nav-link activation: scrollTo FIRST (start()→scrollTo, bug-safe), THEN close
  // (close's start() is a harmless no-op that cannot reset the scroll).
  const onMenuClick = (event: MouseEvent): void => {
    const link = (event.target as Element | null)?.closest<HTMLAnchorElement>(linkSelector);
    if (!link || !menu.contains(link)) return;
    const href = link.getAttribute("href");
    if (!href || !href.startsWith("#")) return;
    event.preventDefault(); // pre-empts the boot module's delegated anchor handler
    if (motion) motion.scrollTo(href);
    close();
  };

  toggle.addEventListener("click", onToggleClick);
  menu.addEventListener("click", onMenuClick);

  // ---- Scroll-spy: highlight the section currently under a thin viewport band ----
  const setActive = (id: string): void => {
    for (const link of links()) {
      const match = link.getAttribute("href") === `#${id}`;
      link.classList.toggle(activeClass, match);
      if (match) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    }
  };

  const sections = Array.from(document.querySelectorAll<HTMLElement>(sectionSelector));
  const spy = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting && entry.target.id) setActive(entry.target.id);
      }
    },
    { rootMargin: "-45% 0px -50% 0px", threshold: 0 }
  );
  sections.forEach((section) => spy.observe(section));

  return {
    destroy: () => {
      anim?.kill();
      cancelAnimationFrame(focusRaf);
      document.removeEventListener("keydown", onKeyDown);
      toggle.removeEventListener("click", onToggleClick);
      menu.removeEventListener("click", onMenuClick);
      spy.disconnect();
      if (isOpen) {
        if (motion?.lenis) motion.start();
        else document.body.style.overflow = previousOverflow;
        if (main) main.inert = false;
        if (footer) footer.inert = false;
        document.body.classList.remove("overlay-open");
      }
    },
  };
}
