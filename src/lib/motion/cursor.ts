/**
 * cursor.ts — drawn cursor (dot + trailing ring)
 * -----------------------------------------------
 * A 1:1 dot plus an eased trailing ring in `mix-blend-mode: difference`, growing
 * over interactive elements. Direct port of v1's CursorFollower discipline:
 *   - STRICTLY `pointer: fine` — on touch/coarse it bails and never touches the
 *     native cursor (anti-patterns #11).
 *   - `cursor: none` is applied ONLY while the drawn cursor is alive (via the
 *     `html.cursor-drawn` class + a scoped style tag), so a failed/torn-down
 *     setup never leaves the page with no cursor.
 *   - Reduced motion → the ring SNAPS to the pointer (no rAF trail), no lerp,
 *     no vestibular-triggering lag (anti-patterns #16).
 *   - Transform/opacity ONLY — hover growth is a `scale()`, never width/height
 *     (anti-patterns #7).
 *
 * Motion values (web-alive/motion-taste):
 *   - Ring trail lerp 0.18/frame (v1 verified feel; a scrub-like smoothing).
 *   - Hover scale to 1.6 (accent, §4 rotation/scale micro range) eased on the
 *     same lerp; reveal opacity 200ms `--ease-ui` (§2 hover 150–250ms).
 */
export interface CursorOptions {
  /** Existing dot element; created + styled if absent. */
  dotSelector?: string;
  /** Existing ring element; created + styled if absent. */
  ringSelector?: string;
  /** Elements that grow the ring on hover. Default `a, button, [data-cursor-hover]`. */
  hoverSelector?: string;
}

export interface CursorHandle {
  destroy(): void;
}

const STYLE_ID = "nf-cursor-style";
const CSS = `
html.cursor-drawn, html.cursor-drawn * { cursor: none !important; }
.nf-cursor-dot, .nf-cursor-ring {
  position: fixed; top: 0; left: 0; pointer-events: none; z-index: 9999;
  border-radius: 50%; mix-blend-mode: difference; will-change: transform;
  opacity: 0; transition: opacity 200ms var(--ease-ui, cubic-bezier(0.25,1,0.5,1));
}
html.cursor-visible .nf-cursor-dot, html.cursor-visible .nf-cursor-ring { opacity: 1; }
.nf-cursor-dot  { width: 6px;  height: 6px;  background: #fff; }
.nf-cursor-ring { width: 34px; height: 34px; border: 1px solid #fff; }
`;

export function mountCursor(opts: CursorOptions = {}): CursorHandle {
  const hoverSelector = opts.hoverSelector ?? "a, button, [data-cursor-hover], input, textarea, select";

  // Fine pointer only — never take over touch/coarse.
  if (typeof window.matchMedia !== "function" || !window.matchMedia("(pointer: fine)").matches) {
    return { destroy: () => {} };
  }

  const root = document.documentElement;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Inject the module's baseline style once (removed on destroy).
  let styleEl = document.getElementById(STYLE_ID) as HTMLStyleElement | null;
  const injectedStyle = !styleEl;
  if (!styleEl) {
    styleEl = document.createElement("style");
    styleEl.id = STYLE_ID;
    styleEl.textContent = CSS;
    document.head.appendChild(styleEl);
  }

  const ensure = (selector: string | undefined, cls: string): HTMLElement => {
    const existing = selector ? document.querySelector<HTMLElement>(selector) : null;
    if (existing) {
      existing.classList.add(cls);
      return existing;
    }
    const el = document.createElement("div");
    el.className = cls;
    el.setAttribute("aria-hidden", "true");
    document.body.appendChild(el);
    return el;
  };

  const dot = ensure(opts.dotSelector, "nf-cursor-dot");
  const ring = ensure(opts.ringSelector, "nf-cursor-ring");
  const createdDot = !opts.dotSelector;
  const createdRing = !opts.ringSelector;

  root.classList.add("cursor-drawn"); // now (and only now) hide the native cursor

  const pointer = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
  const ringPos = { x: pointer.x, y: pointer.y };
  let ringScale = 1;
  let hover = false;
  let visible = false;
  let rafId = 0;

  const place = (el: HTMLElement, x: number, y: number, scale = 1): void => {
    el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${scale})`;
  };

  const reveal = (): void => {
    if (!visible) {
      visible = true;
      root.classList.add("cursor-visible");
    }
  };

  const onMove = (event: PointerEvent): void => {
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    place(dot, pointer.x, pointer.y);
    if (reduce) {
      ringScale = hover ? 1.6 : 1;
      place(ring, pointer.x, pointer.y, ringScale); // snap: no trailing lag
    }
    reveal();
  };

  const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
  const loop = (): void => {
    ringPos.x = lerp(ringPos.x, pointer.x, 0.18);
    ringPos.y = lerp(ringPos.y, pointer.y, 0.18);
    ringScale = lerp(ringScale, hover ? 1.6 : 1, 0.18);
    place(ring, ringPos.x, ringPos.y, ringScale);
    rafId = requestAnimationFrame(loop);
  };

  const onOver = (event: Event): void => {
    if ((event.target as Element | null)?.closest?.(hoverSelector)) {
      hover = true;
      ring.classList.add("is-hover");
      if (reduce) place(ring, pointer.x, pointer.y, (ringScale = 1.6));
    }
  };
  const onOut = (event: Event): void => {
    if ((event.target as Element | null)?.closest?.(hoverSelector)) {
      hover = false;
      ring.classList.remove("is-hover");
      if (reduce) place(ring, pointer.x, pointer.y, (ringScale = 1));
    }
  };
  const onLeaveWindow = (): void => root.classList.remove("cursor-visible");
  const onEnterWindow = (): void => {
    if (visible) root.classList.add("cursor-visible");
  };

  window.addEventListener("pointermove", onMove, { passive: true });
  document.addEventListener("mouseover", onOver);
  document.addEventListener("mouseout", onOut);
  document.addEventListener("mouseleave", onLeaveWindow);
  document.addEventListener("mouseenter", onEnterWindow);
  if (!reduce) rafId = requestAnimationFrame(loop);

  return {
    destroy: () => {
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("mouseover", onOver);
      document.removeEventListener("mouseout", onOut);
      document.removeEventListener("mouseleave", onLeaveWindow);
      document.removeEventListener("mouseenter", onEnterWindow);
      if (rafId) cancelAnimationFrame(rafId);
      root.classList.remove("cursor-drawn", "cursor-visible");
      if (createdDot) dot.remove();
      else dot.classList.remove("nf-cursor-dot");
      if (createdRing) ring.remove();
      else ring.classList.remove("nf-cursor-ring", "is-hover");
      if (injectedStyle) styleEl?.remove();
    },
  };
}
