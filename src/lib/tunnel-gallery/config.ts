/* ─────────────────────────────────────────────────────────────────────────
   TunnelGallery — config & types
   v2 "Night Flight" · Beat 4 "The Flight" (SITE_PLAN §2, the story's climax).

   Ported from v1 JourneyTunnel.js (branch night-flight-transform, verified 61fps).
   The scene tuning is carried verbatim from v1; only the beam palette is retinted
   from v1's crimson/orange to the v2 plan's single ember accent (#E5484D family).
   ------------------------------------------------------------------------ */

export interface TunnelImage {
  src: string;
  alt: string;
  place: string;
  tag: string;
  width: number;
  height: number;
}

export interface TunnelOptions {
  images: TunnelImage[];
  /** Force-fail the capability gate (e.g. site-level reduced-motion pref). */
  reducedMotion?: boolean;
}

export interface TunnelHandle {
  destroy(): void;
}

/* ── Scene tuning (carried verbatim from v1 — visually iterated) ────────────
   The beam runs along the ring's LOCAL +Z. Under Three's Euler 'XYZ' order the
   Z-axis direction is set by rotation.x (vertical lean) and rotation.y
   (horizontal swing) only — rotation.z just rolls the photos in-plane. So the
   diagonal that "reads left→right across the viewport" comes from tiltY; tiltX
   adds the downward lean + perspective; tiltZ orients the photo ellipse. */
export const RING = {
  radius: 3.35, // circle radius of the photo ring (world units)
  planeH: 1.32, // shared plane height; width follows each photo's aspect
  tiltX: 0.62, // pitch → axis leans down the screen
  tiltY: 0.75, // yaw → axis swings right → this is what makes it read diagonal
  tiltZ: 0.34, // roll → tips the orbiting-photo ellipse
  maxPlanes: 10,
};

export const CAMERA = { z: 9.4, fov: 40 };

/* ~2 photo cycles across the pin. */
export const SCRUB = { end: '+=220%', cycles: 2, value: 0.8 };

/* Linear fog → depth fade. Color matches the v2 night canvas (#0B0B10) so the
   receding planes dissolve into the page background, not a stray black. */
export const FOG = { near: 8.4, far: 17.5, color: 0x0b0b10 };

/* ── Palette — v2 ember accent (SITE_PLAN §2). NO cyan. ────────────────────
   ember beam core #E5484D → mid #FF6B5E → warm-white hot core line. */
export const COLOR_CORE = 0xe5484d; // ember (the one accent)
export const COLOR_MID = 0xff6b5e; // hover-ember
export const COLOR_HOT = 0xfff1e8; // warm white (hot centerline)

/* ── Subtle in-plane parallax (IMPROVEMENT over v1) ─────────────────────────
   Cheap path: sample a zoomed-in sub-rect of each texture (repeat < 1) and pan
   the offset by the plane's depth. No shader edit, no extra pass — MeshBasic
   applies texture.offset/repeat natively, so fog + sRGB + tone-mapping survive.
   The pan stays inside the zoom margin, so ClampToEdge never smears an edge. */
export const PARALLAX = {
  zoom: 1.09, // >1 = zoom in; leaves a margin to pan within
  ampX: 0.05, // horizontal pan range across the depth sweep
  ampY: 0.022, // vertical pan range (per-plane seeded, for variety)
};

/* ── Entry seam (IMPROVEMENT, per plan) ─────────────────────────────────────
   Beat 3 leaves a "thin ember thread"; the tunnel's beam must ease in FROM that
   thread on pin-engage rather than pop. `radialMin` = thread thickness at entry
   (fraction of full beam radius); the beam grows to full as the pin settles. */
export const ENTRY = {
  radialMin: 0.16, // thin-thread radial scale at t=0
  lerp: 0.055, // per-frame ease toward the active/inactive target (~350ms)
};

/* Canvas opacity ramp on pin engage/release (v1's P1 fade — kept). */
export const FADE_MS = 400;

/* Capability gate: narrower than this → the marquee fallback reads better. */
export const MIN_WIDTH = 860;
