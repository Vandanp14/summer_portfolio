/**
 * dragon-flight.ts — the "Night Flight" signature moment.
 *
 * A framework-free DOM module: mount it into a container and it renders the
 * hand-built Night Fury (Toothless), flying along a scroll-driven waypoint path
 * that IS the site's narrative spine (SITE_PLAN §2 beats). One GSAP
 * ScrollTrigger reads document scroll `progress` (0..1) — pin-safe, unlike v1's
 * window scroll-math which mis-tracked the pinned tunnel — and the RAF loop
 * interpolates the WAYPOINTS below into a pose every frame.
 *
 * Public contract:
 *   mountDragonFlight(container, opts?) → { destroy() }
 *   · returns a NO-OP handle (never touches the DOM/GL) when the capability gate
 *     refuses — reduced-motion, save-data, 2g, low memory/cores, no WebGL, or a
 *     software renderer. The SVG poster fallback then stays up.
 *   · adds `html.webgl-live` ONLY on genuine init (poster hides on that class),
 *     and removes it on destroy — identical signalling to v1.
 *
 * Palette tokens (documented in README-integration.md; three.js hexes hardcoded
 * to match): canvas #0B0B10 · ember #E5484D · eyes #57E389.
 */
import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import { canRun3D } from './capability';
import { buildToothless, makeToonGradient } from './toothless';
import { sampleFlight, type Waypoint } from './waypoints';

gsap.registerPlugin(ScrollTrigger);

// ════════════════════════════════════════════════════════════════════════════
//  WAYPOINTS — THE TUNING SURFACE
//  Edit these to re-choreograph the flight. Progress is document scroll 0..1.
//  Position is world-space of the dragon wrapper (right-third framing: +x is
//  screen-right, +y up, +z toward camera). yaw/bank are radians; the 3/4 flying
//  view base is yaw ≈ -0.62. flapRate is Hz, flapAmp radians (→0 folds wings).
//
//  These progress values are DEFAULTS keyed to nominal section geometry. The
//  integrator retunes them against the real page: because the Flight/tunnel beat
//  is PINNED, its scroll span inflates — ScrollTrigger.progress already accounts
//  for that, so only the numbers here move, never the maths.
//
//  BEAT MAP (SITE_PLAN §2):
//    Encounter (hero)      → wp 1-2   full presence, right third, idle flap
//    The Work (about/exp)  → wp 3-4   banks away + fades, fully out by About end
//    absent (Work tail →   → wp 5-6   off-stage, NOT drawn (Inventory + pinned
//      Inventory → Flight)             tunnel climax own their folds alone)
//    The Flight (exit)     → wp 7-8   swoops back in from upper-right, descending
//    The Landing (contact) → wp 9     perches, wings fold (flap→0), eyes to copy
// ════════════════════════════════════════════════════════════════════════════
// RETUNED against the real page (integration, 1440×900, tunnel pinned):
//   maxScroll 9128px · About end = progress 0.213 · Skills 0.53–0.60 ·
//   tunnel PIN start 0.648 · tunnel PIN end / UNPIN = 0.865 · Contact top 0.964.
// So the Work-exit lands on About-end (~0.21) and the absent-tail + swoop-back
// hinge on the measured unpin (0.865): dragon stays hidden through the whole
// pinned climax, then materialises as it releases. Only the `progress` numbers
// moved from the nominal defaults; the pose maths are unchanged.
export const WAYPOINTS: Waypoint[] = [
  // ── Encounter — hero: full presence in the clear right third, banking idle ──
  { progress: 0.0, x: 2.75, y: -0.42, z: 0.0, yaw: -0.62, bank: 0.02, scale: 1.0, opacity: 1, flapRate: 0.8, flapAmp: 0.3 },
  { progress: 0.09, x: 2.8, y: -0.5, z: 0.0, yaw: -0.6, bank: -0.03, scale: 1.0, opacity: 1, flapRate: 0.8, flapAmp: 0.32 },

  // ── The Work — peels off stage-right, banks hard, recedes, opacity 1→0 ──
  { progress: 0.15, x: 3.9, y: -0.95, z: -1.2, yaw: -0.15, bank: -0.42, scale: 0.94, opacity: 0.7, flapRate: 1.0, flapAmp: 0.5 },
  // fully off-canvas + faded by the end of About (measured About-bottom ≈ 0.213)
  { progress: 0.21, x: 7.6, y: -2.1, z: -2.8, yaw: 0.55, bank: -0.62, scale: 0.82, opacity: 0, flapRate: 1.15, flapAmp: 0.55 },

  // ── absent — off-stage through Work tail, Inventory (skills), Flight tunnel ──
  { progress: 0.26, x: 9.0, y: -1.0, z: -3.2, yaw: 0.6, bank: -0.5, scale: 0.8, opacity: 0, flapRate: 1.0, flapAmp: 0.5, absent: true },
  // ends high + stage-right, poised to dive right as the tunnel UNPINS (≈0.865)
  { progress: 0.86, x: 8.6, y: 3.0, z: -3.4, yaw: 0.4, bank: 0.35, scale: 0.8, opacity: 0, flapRate: 1.0, flapAmp: 0.55, absent: true },

  // ── The Flight (exit) — swoops back in from the upper-right, materializing ──
  { progress: 0.9, x: 4.6, y: 2.4, z: -2.0, yaw: -0.35, bank: 0.5, scale: 0.9, opacity: 0, flapRate: 1.05, flapAmp: 0.6 },
  // fully materialised as Contact enters frame (measured Contact-top ≈ 0.964)
  { progress: 0.95, x: 2.95, y: 0.5, z: -0.5, yaw: -0.66, bank: 0.2, scale: 0.96, opacity: 1, flapRate: 0.8, flapAmp: 0.4 },

  // ── The Landing — Contact: perched, wings fold, eyes turned toward the copy ──
  { progress: 1.0, x: 2.4, y: -0.55, z: 0.0, yaw: -0.78, bank: 0.0, scale: 1.02, opacity: 1, flapRate: 0.0, flapAmp: 0.0 },
];

// ── Model framing (ported from v1) ──────────────────────────────────────────
// The dragon lives in the right third so a left-aligned hero column stays clear;
// the camera looks slightly right-of-centre so the model reads there undistorted.
const DRAGON = {
  targetSize: 3.5, // world units for the largest bind-pose dimension
  pitch: 0.02, // slight nose-down base tilt (rotation.x)
};

// Responsive layout knobs — waypoint x/scale are authored for WIDE; NARROW pulls
// the dragon toward centre and shrinks it so it never crowds portrait text.
const WIDE = { xMul: 1.0, scaleMul: 1.0, look: 0.55 };
const NARROW = { xMul: 0.55, scaleMul: 0.72, look: 0.2 };
const NARROW_BREAKPOINT = 860;

// Pointer-parallax amounts (subtle — ported from v1).
const PARALLAX = {
  dragonX: 0.05,
  dragonYaw: 0.12,
  dragonPitch: 0.05,
  cameraX: 0.12,
  cameraY: 0.08,
};

const clamp01 = (v: number): number => (v < 0 ? 0 : v > 1 ? 1 : v);

export interface DragonFlightOptions {
  /** Force the reduced-motion refusal path (island can pass a known value). */
  reducedMotion?: boolean;
}

export interface DragonFlightHandle {
  destroy(): void;
}

const NOOP_HANDLE: DragonFlightHandle = { destroy() {} };

export default function mountDragonFlight(
  container: HTMLElement,
  opts?: DragonFlightOptions,
): DragonFlightHandle {
  if (typeof window === 'undefined' || !container) return NOOP_HANDLE;

  // ── Capability gate — refuse cleanly, leaving the SVG poster fallback up. ──
  if (!canRun3D(opts?.reducedMotion)) return NOOP_HANDLE;

  // ── Canvas: fixed, full-viewport, behind content, non-interactive, hidden ──
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  Object.assign(canvas.style, {
    position: 'fixed',
    inset: '0',
    width: '100%',
    height: '100%',
    display: 'block',
    pointerEvents: 'none',
    // token fallbacks — host CSS may override via these custom properties
    zIndex: 'var(--df-z, 0)',
    background: 'transparent',
  } as Partial<CSSStyleDeclaration>);
  container.appendChild(canvas);

  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'low-power',
    });
  } catch {
    // GL construction failed after the gate passed — bail, leave poster up.
    canvas.remove();
    return NOOP_HANDLE;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); // DPR ≤ 2
  renderer.setClearColor(0x000000, 0); // transparent → page #0B0B10 shows through
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.shadowMap.enabled = false; // no shadows — perf

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  camera.position.set(0, 0.5, 6.2);

  // ── Lighting (4 lights, no shadows) — warm ambient + ember rim + 2 fills. ──
  // The ember-orange key from behind-above is the Night-Fury fire rim; the toon
  // gradient ramp quantizes everything into clean cel bands.
  const hemi = new THREE.HemisphereLight(0x2e2622, 0x060506, 0.42);
  scene.add(hemi);
  const key = new THREE.DirectionalLight(0xf9682e, 2.9); // ember-fire rim
  key.position.set(-2.6, 4.2, -4.6);
  scene.add(key);
  const fill = new THREE.DirectionalLight(0xffead8, 0.5); // warm-neutral fill
  fill.position.set(-4.6, 1.1, 4.4);
  scene.add(fill);
  const nearFill = new THREE.DirectionalLight(0xfff1e2, 0.85); // catches near edges
  nearFill.position.set(4.2, 2.6, 5.0);
  scene.add(nearFill);

  // ── Build the hand-made Night Fury, normalize scale + recenter, wrap it. ──
  const gradient = makeToonGradient(THREE);
  const built = buildToothless(THREE, gradient);
  const model = built.root;
  model.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(model);
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  const maxDim = Math.max(size.x, size.y, size.z) || 1;
  const norm = DRAGON.targetSize / maxDim;
  model.scale.setScalar(norm);
  model.position.copy(center).multiplyScalar(-norm);

  const dragon = new THREE.Group();
  dragon.add(model);
  scene.add(dragon);

  // Whole-dragon opacity: three has no group opacity, so fade every shared
  // material together (transparent must be on for opacity < 1 to take effect).
  const dragonMats = Object.values(built.materials);
  dragonMats.forEach((m) => {
    m.transparent = true;
  });
  const setDragonOpacity = (o: number): void => {
    const v = clamp01(o);
    for (const m of dragonMats) m.opacity = v;
  };

  // ── Ember mote cloud — warm motes hazing around the dragon, fade with it. ──
  const particleCount = 120;
  const pPos = new Float32Array(particleCount * 3);
  const pSpeeds = new Float32Array(particleCount);
  for (let i = 0; i < particleCount; i++) {
    const theta = Math.random() * Math.PI * 2;
    const r = 1.2 + Math.random() * 3;
    pPos[i * 3] = Math.cos(theta) * r;
    pPos[i * 3 + 1] = (Math.random() - 0.5) * 4.5;
    pPos[i * 3 + 2] = Math.sin(theta) * r;
    pSpeeds[i] = 0.02 + Math.random() * 0.04;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const pMat = new THREE.PointsMaterial({
    color: new THREE.Color(0xe5484d), // ember token
    size: 0.014,
    transparent: true,
    opacity: 0.12,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    sizeAttenuation: true,
  });
  const particles = new THREE.Points(pGeo, pMat);
  particles.position.set(2.6, 0.6, -0.5);
  scene.add(particles);

  // ── Scroll progress via ONE ScrollTrigger (pin-safe; NOT window scroll math) ─
  let scrollTarget = 0;
  let scrollCurrent = 0;
  const scrollTrigger = ScrollTrigger.create({
    trigger: document.documentElement,
    start: 'top top',
    end: 'bottom bottom',
    // No scrubbed tween: we read progress and drive the RAF loop ourselves so
    // timing stays owned by one clock. self.progress is pin-corrected.
    onUpdate: (self) => {
      scrollTarget = self.progress;
    },
  });
  scrollTarget = scrollTrigger.progress;
  scrollCurrent = scrollTarget; // seed so a mid-page load doesn't animate from 0

  // ── Pointer parallax ──
  const mouse = { x: 0, y: 0 };
  const handleMouse = (e: PointerEvent): void => {
    mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -((e.clientY / window.innerHeight) * 2 - 1);
  };
  window.addEventListener('pointermove', handleMouse, { passive: true });

  // ── Resize + responsive layout ──
  let layout = WIDE;
  const handleResize = (): void => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    layout = w < NARROW_BREAKPOINT ? NARROW : WIDE;
    ScrollTrigger.refresh();
  };
  handleResize();
  window.addEventListener('resize', handleResize);

  // ── Manual performance.now timing (THREE.Clock/Timer avoided; ported) ──
  let clockOldTime = 0;
  let clockElapsed = 0;
  const getDelta = (): number => {
    const now = performance.now() / 1000;
    const diff = now - clockOldTime;
    clockOldTime = now;
    clockElapsed += diff;
    return diff;
  };
  const startClock = (): void => {
    clockOldTime = performance.now() / 1000;
    clockElapsed = 0;
  };

  let running = false;
  let raf = 0;
  let deadZoneCleared = false; // one transparent frame flushed on entering a skip

  const frame = (): void => {
    raf = window.requestAnimationFrame(frame);
    const dt = getDelta();
    const elapsed = clockElapsed;

    // Ease the raw scroll progress → smoothed s (the pin-corrected 0..1).
    scrollCurrent += (scrollTarget - scrollCurrent) * 0.06;
    const s = clamp01(scrollCurrent);

    const pose = sampleFlight(WAYPOINTS, s);

    // Dead zone: off-stage OR fully transparent → skip all draw work. Flush ONE
    // frame on entry (clears the last dragon pixels) then idle the loop.
    const shouldSkip = !pose.visible || pose.opacity <= 0.002;
    if (shouldSkip) {
      if (!deadZoneCleared) {
        dragon.visible = false;
        particles.visible = false;
        camera.position.x = mouse.x * PARALLAX.cameraX;
        camera.position.y = 0.5 + mouse.y * PARALLAX.cameraY;
        camera.lookAt(layout.look, 0.05, 0);
        renderer.render(scene, camera);
        deadZoneCleared = true;
      }
      return;
    }
    deadZoneCleared = false;
    dragon.visible = true;

    setDragonOpacity(pose.opacity);

    // Idle life settles to 0 as the wings fold (flapAmp→0 on the landing perch).
    const life = clamp01(pose.flapAmp / 0.3);
    const bob = Math.sin(elapsed * 0.5) * 0.07 * life;

    dragon.position.x = pose.x * layout.xMul + mouse.x * PARALLAX.dragonX;
    dragon.position.y = pose.y + bob;
    dragon.position.z = pose.z;
    dragon.rotation.y =
      pose.yaw + mouse.x * PARALLAX.dragonYaw + Math.sin(elapsed * 0.16) * 0.05 * life;
    dragon.rotation.z = pose.bank + Math.sin(elapsed * 0.22) * 0.02 * life;
    dragon.rotation.x =
      DRAGON.pitch - mouse.y * PARALLAX.dragonPitch + Math.sin(elapsed * 0.19) * 0.02 * life;
    dragon.scale.setScalar(pose.scale * layout.scaleMul);

    // Wing flap — downstroke-biased sine at the waypoint rate/amp. Folds at rest.
    const flapT = elapsed * Math.PI * 2 * pose.flapRate;
    const flap = Math.sin(flapT) - 0.22 * Math.sin(2 * flapT);
    const wz = built.wingBaseZ + flap * pose.flapAmp;
    built.wingR.rotation.z = wz;
    built.wingL.rotation.z = -wz;
    built.head.rotation.z = Math.sin(elapsed * 0.5) * 0.03 * life;

    // Ember motes — haze with the dragon, fade with its opacity, follow its x.
    const particleOpacity = 0.12 * pose.opacity;
    particles.visible = particleOpacity > 0.005;
    if (particles.visible) {
      particles.position.x = dragon.position.x;
      const arr = pGeo.attributes.position.array as Float32Array;
      for (let i = 0; i < particleCount; i++) {
        arr[i * 3 + 1] += pSpeeds[i] * dt * 0.3;
        arr[i * 3] += Math.sin(elapsed * 0.5 + i) * dt * 0.02;
        arr[i * 3 + 2] += Math.cos(elapsed * 0.3 + i * 0.5) * dt * 0.02;
        if (arr[i * 3 + 1] > 3) {
          arr[i * 3 + 1] = -2.2;
          const theta = Math.random() * Math.PI * 2;
          const r = 1.2 + Math.random() * 3;
          arr[i * 3] = Math.cos(theta) * r;
          arr[i * 3 + 2] = Math.sin(theta) * r;
        }
      }
      pGeo.attributes.position.needsUpdate = true;
      pMat.opacity = particleOpacity;
    }

    // Camera pointer parallax; look slightly right-of-centre (right-third framing).
    camera.position.x = mouse.x * PARALLAX.cameraX;
    camera.position.y = 0.5 + mouse.y * PARALLAX.cameraY;
    camera.lookAt(layout.look, 0.05, 0);

    renderer.render(scene, camera);
  };

  const start = (): void => {
    if (running) return;
    running = true;
    startClock();
    frame();
  };
  const stop = (): void => {
    running = false;
    window.cancelAnimationFrame(raf);
  };

  // ── On-screen gate + tab-visibility gate + one-shot pagehide stop. ──
  const io = new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop()), {
    threshold: 0,
  });
  io.observe(canvas);
  const handleVisibility = (): void => {
    if (document.hidden) stop();
    else start();
  };
  document.addEventListener('visibilitychange', handleVisibility);
  const handlePageHide = (): void => stop();
  window.addEventListener('pagehide', handlePageHide, { once: true });

  // ── WebGL context-loss handling (mobile tab-switch, GPU pressure). ──
  const handleContextLost = (e: Event): void => {
    e.preventDefault(); // required, else the context never restores
    stop();
  };
  const handleContextRestored = (): void => {
    // three re-uploads GPU resources lazily on the next render; just resume.
    deadZoneCleared = false;
    if (!document.hidden) start();
  };
  canvas.addEventListener('webglcontextlost', handleContextLost);
  canvas.addEventListener('webglcontextrestored', handleContextRestored);

  // Real render signal — hide the SVG poster. Reached only after the gate passed.
  document.documentElement.classList.add('webgl-live');

  if (!document.hidden) start();

  // ── Full teardown: listeners, observer, ScrollTrigger, every GPU resource. ──
  const destroy = (): void => {
    document.documentElement.classList.remove('webgl-live');
    stop();
    io.disconnect();
    scrollTrigger.kill();
    window.removeEventListener('pointermove', handleMouse);
    window.removeEventListener('resize', handleResize);
    document.removeEventListener('visibilitychange', handleVisibility);
    window.removeEventListener('pagehide', handlePageHide);
    canvas.removeEventListener('webglcontextlost', handleContextLost);
    canvas.removeEventListener('webglcontextrestored', handleContextRestored);

    for (const g of built.geometries) g.dispose();
    for (const m of dragonMats) m.dispose();
    gradient.dispose();
    pGeo.dispose();
    pMat.dispose();
    renderer.dispose();
    canvas.remove();
  };

  return { destroy };
}
