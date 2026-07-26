/* ─────────────────────────────────────────────────────────────────────────
   TunnelGallery — v2 "Night Flight" · Beat 4 "The Flight" (climax).

   Pure TypeScript DOM module. No framework imports — mounts into a plain
   <section> that an Astro island renders. Ported from the verified v1
   JourneyTunnel.js (61fps, clean pin/scrub, capability gate, full disposal);
   this version keeps that architecture and adds the plan's ember retint plus
   four improvements (see PORT + IMPROVE notes inline and in README-integration).

     mountTunnelGallery(section, { images, reducedMotion? }) -> { destroy() }

   Capable client  → builds the WebGL tunnel, marks section [data-tunnel-state=live].
   Incapable / gated → returns a no-op handle and touches NOTHING, so the
                       island's server-rendered marquee fallback stays as SSR'd.
   ------------------------------------------------------------------------ */
import * as THREE from 'three';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import { canRunTunnel } from './capability';
import { BEAM_VERT, OUTER_FRAG, CORE_FRAG } from './shaders';
import {
  RING,
  CAMERA,
  SCRUB,
  FOG,
  COLOR_CORE,
  COLOR_MID,
  COLOR_HOT,
  PARALLAX,
  ENTRY,
  FADE_MS,
  type TunnelImage,
  type TunnelOptions,
  type TunnelHandle,
} from './config';

gsap.registerPlugin(ScrollTrigger);

/* Double-mount safety: one live instance per section element. */
const registry = new WeakMap<HTMLElement, TunnelHandle>();
const NOOP: TunnelHandle = { destroy() {} };

interface PlaneData {
  place: string;
  tag: string;
  seed: number; // per-plane parallax variety, [-1, 1]
}

export default function mountTunnelGallery(
  section: HTMLElement,
  opts: TunnelOptions
): TunnelHandle {
  const existing = registry.get(section);
  if (existing) return existing;

  const images: TunnelImage[] = (opts?.images ?? []).slice(0, RING.maxPlanes);

  // Gate: on any fail, leave the DOM untouched → marquee fallback stays.
  if (!canRunTunnel(opts?.reducedMotion) || images.length === 0) {
    return NOOP;
  }

  // ── DOM contract (see README-integration.md) ─────────────────────────────
  const stage =
    (section.querySelector<HTMLElement>('[data-tunnel-stage]')) ?? section;
  const placeEl = section.querySelector<HTMLElement>('[data-tunnel-place]');
  const tagEl = section.querySelector<HTMLElement>('[data-tunnel-tag]');
  const indexEl = section.querySelector<HTMLElement>('[data-tunnel-index]');

  const canvas = document.createElement('canvas');
  canvas.className = 'tunnel-gallery__canvas';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.display = 'block';
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  canvas.style.opacity = '0';
  canvas.style.transition = `opacity ${FADE_MS}ms ease`;
  stage.appendChild(canvas);

  // Capable client → hand over from the SSR marquee fallback to the live scene.
  section.dataset.tunnelState = 'live';

  let disposed = false;

  // ── Renderer ──────────────────────────────────────────────────────────────
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  });
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); // DPR ≤ 2

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(FOG.color, FOG.near, FOG.far);

  const camera = new THREE.PerspectiveCamera(CAMERA.fov, 1, 0.1, 100);
  camera.position.set(0, 0, CAMERA.z);
  camera.lookAt(0, 0, 0);

  // ── Ring: static diagonal tilt → scrubbed spin ────────────────────────────
  const ringTilt = new THREE.Group();
  ringTilt.rotation.set(RING.tiltX, RING.tiltY, RING.tiltZ);
  scene.add(ringTilt);

  const ringSpin = new THREE.Group();
  ringTilt.add(ringSpin);

  // ── Volumetric ember beam: outer glow shell + inner hot core ──────────────
  // Wrapped in a group so its radial (x,y) scale can ease in from a thin thread.
  const beamGroup = new THREE.Group();
  ringTilt.add(beamGroup);

  const makeBeam = (
    radius: number,
    frag: string,
    extra: Record<string, THREE.IUniform>
  ) => {
    const geo = new THREE.CylinderGeometry(radius, radius, 30, 48, 1, true);
    geo.rotateX(Math.PI / 2); // cylinder axis Y → ring axis Z
    const mat = new THREE.ShaderMaterial({
      vertexShader: BEAM_VERT,
      fragmentShader: frag,
      uniforms: {
        uTime: { value: 0 },
        uIntensity: { value: 0.0 }, // starts dark; eases in with the entry seam
        uFlow: { value: 0.28 },
        uOpacity: { value: 1 },
        ...extra,
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      fog: false,
    });
    const mesh = new THREE.Mesh(geo, mat);
    beamGroup.add(mesh);
    return { geo, mat };
  };

  const outer = makeBeam(1.14, OUTER_FRAG, {
    uCore: { value: new THREE.Color(COLOR_CORE) },
    uMid: { value: new THREE.Color(COLOR_MID) },
    uHot: { value: new THREE.Color(COLOR_HOT) },
  });
  const core = makeBeam(0.28, CORE_FRAG, {
    uMid: { value: new THREE.Color(COLOR_MID) },
    uHot: { value: new THREE.Color(COLOR_HOT) },
  });

  // ── Photo planes ──────────────────────────────────────────────────────────
  const loader = new THREE.TextureLoader();
  const maxAniso = renderer.capabilities.getMaxAnisotropy?.() ?? 1;
  const PARA_MARGIN = (1 - 1 / PARALLAX.zoom) / 2; // pan room inside the zoom
  const clampPan = (v: number) =>
    Math.max(-PARA_MARGIN, Math.min(PARA_MARGIN, v));

  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.MeshBasicMaterial[] = [];
  const count = images.length;

  const planes = images.map((item, i) => {
    const aspect = (item.width || 3) / (item.height || 2);
    const geo = new THREE.PlaneGeometry(RING.planeH * aspect, RING.planeH);
    geometries.push(geo);

    const mat = new THREE.MeshBasicMaterial({
      color: 0x161616, // dark tint until the texture resolves / on error
      transparent: true,
      opacity: 1,
      side: THREE.DoubleSide,
      toneMapped: false,
    });
    materials.push(mat);

    loader.load(
      item.src,
      (tex) => {
        if (disposed) {
          tex.dispose();
          return;
        }
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = Math.min(maxAniso, 8);
        // IMPROVEMENT — in-plane parallax: sample a zoomed sub-rect and pan it.
        tex.wrapS = THREE.ClampToEdgeWrapping;
        tex.wrapT = THREE.ClampToEdgeWrapping;
        tex.repeat.set(1 / PARALLAX.zoom, 1 / PARALLAX.zoom);
        tex.offset.set(PARA_MARGIN, PARA_MARGIN);
        mat.map = tex;
        mat.color.setScalar(1);
        mat.needsUpdate = true;
      },
      undefined,
      () => {
        /* onError: keep the dark tint — no crash, mirrors the marquee fallback */
      }
    );

    const angle = (i / count) * Math.PI * 2;
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(
      Math.cos(angle) * RING.radius,
      Math.sin(angle) * RING.radius,
      0
    );
    const data: PlaneData = {
      place: item.place,
      tag: item.tag,
      seed: Math.sin(i * 12.9898) * 2 - 1, // deterministic [-1,1]
    };
    mesh.userData = data;
    ringSpin.add(mesh);
    return mesh;
  });

  // ── Scroll scrub (ScrollTrigger pin) ──────────────────────────────────────
  const reduceMotion =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const state = { progress: 0, vel: 0 };
  const trigger = ScrollTrigger.create({
    trigger: section,
    start: 'top top',
    end: SCRUB.end,
    scrub: SCRUB.value,
    pin: true,
    anticipatePin: 1,
    invalidateOnRefresh: true,
    onToggle: (self) => {
      // Pin engage / release → 400ms canvas opacity ramp (entry/exit fade).
      if (!reduceMotion) canvas.style.opacity = self.isActive ? '1' : '0';
    },
    onUpdate: (self) => {
      state.progress = self.progress;
      state.vel = Math.min(1, Math.abs(self.getVelocity()) / 2600);
    },
  });

  // ── Resize (container-sized) ──────────────────────────────────────────────
  const resize = () => {
    const w = stage.clientWidth || section.clientWidth || window.innerWidth;
    const h = stage.clientHeight || section.clientHeight || window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  resize();
  const ro =
    typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
  ro?.observe(stage);
  window.addEventListener('resize', resize);

  // ── Render loop (gated on-screen + tab visibility) ────────────────────────
  // performance.now timing (no THREE.Clock); reseated to 0 on each resume.
  let clockStart = performance.now() / 1000;
  const getElapsed = () => performance.now() / 1000 - clockStart;

  let raf = 0;
  let running = false;
  let frontIndex = -1;
  let beamEntry = 0; // 0 = thin thread, 1 = full tunnel (eased in on engage)

  const parentQuat = new THREE.Quaternion();
  const camDir = camera.position.clone().normalize(); // ring center = origin
  const dir = new THREE.Vector3();
  const worldPos = new THREE.Vector3();

  const frame = () => {
    raf = requestAnimationFrame(frame);
    const t = getElapsed();

    // Scrub → ring spin (~2 photo cycles). Velocity decays between events.
    ringSpin.rotation.z = state.progress * SCRUB.cycles * Math.PI * 2;
    state.vel *= 0.92;

    // IMPROVEMENT — entry seam: beam eases from a thin thread to full tunnel.
    const entryTarget = trigger.isActive ? 1 : 0;
    beamEntry += (entryTarget - beamEntry) * ENTRY.lerp;
    const eased = beamEntry * beamEntry * (3 - 2 * beamEntry); // smoothstep
    const radial = ENTRY.radialMin + (1 - ENTRY.radialMin) * eased;
    beamGroup.scale.set(radial, radial, 1);

    ringSpin.updateWorldMatrix(true, false);
    ringSpin.getWorldQuaternion(parentQuat).invert();

    // Per-plane billboard + pseudo-DOF (opacity / scale / darken) + parallax.
    let bestFacing = -2;
    let bestIdx = frontIndex;
    for (let i = 0; i < planes.length; i++) {
      const p = planes[i];
      const mat = p.material as THREE.MeshBasicMaterial;
      p.quaternion.copy(parentQuat).multiply(camera.quaternion); // face camera
      p.getWorldPosition(worldPos);
      dir.copy(worldPos).normalize();
      const facing = dir.dot(camDir); // 1 = front, -1 = back
      const f = facing * 0.5 + 0.5; // 0..1
      const sharp = Math.pow(f, 1.35);
      mat.opacity = 0.15 + 0.85 * sharp;
      const s = 0.82 + 0.18 * f;
      p.scale.set(s, s, s);
      const shade = 0.34 + 0.66 * sharp; // pseudo-DOF darken toward the back
      if (mat.map) {
        mat.color.setScalar(shade);
        // Pan the zoomed sub-rect by depth → subtle in-plane parallax.
        const seed = (p.userData as PlaneData).seed;
        const px = clampPan((0.5 - f) * PARALLAX.ampX);
        const py = clampPan(seed * (0.5 - f) * PARALLAX.ampY);
        mat.map.offset.set(PARA_MARGIN + px, PARA_MARGIN + py);
      }
      if (facing > bestFacing) {
        bestFacing = facing;
        bestIdx = i;
      }
    }

    // Front photo → live caption (imperative DOM write; no per-frame churn).
    if (bestIdx !== frontIndex && planes[bestIdx]) {
      frontIndex = bestIdx;
      const { place, tag } = planes[bestIdx].userData as PlaneData;
      if (placeEl) placeEl.textContent = place;
      if (tagEl) tagEl.textContent = tag;
      if (indexEl) {
        indexEl.textContent = `${String(bestIdx + 1).padStart(2, '0')} / ${String(
          planes.length
        ).padStart(2, '0')}`;
      }
    }

    // Beam: constant magical flow; intensity pulses with scrub velocity and is
    // gated by the entry ease so it literally grows out of the thin thread.
    const targetI = (0.8 + state.vel * 0.7) * eased;
    outer.mat.uniforms.uTime.value = t;
    core.mat.uniforms.uTime.value = t;
    outer.mat.uniforms.uIntensity.value +=
      (targetI - outer.mat.uniforms.uIntensity.value) * 0.08;
    core.mat.uniforms.uIntensity.value = outer.mat.uniforms.uIntensity.value;
    const targetFlow = 0.26 + state.vel * 0.5;
    outer.mat.uniforms.uFlow.value +=
      (targetFlow - outer.mat.uniforms.uFlow.value) * 0.06;
    core.mat.uniforms.uFlow.value = outer.mat.uniforms.uFlow.value;

    renderer.render(scene, camera);
  };

  const start = () => {
    if (running || disposed) return;
    running = true;
    clockStart = performance.now() / 1000; // reseat clock on resume
    frame();
  };
  const stop = () => {
    running = false;
    cancelAnimationFrame(raf);
  };

  const io = new IntersectionObserver(
    ([e]) => (e.isIntersecting ? start() : stop()),
    { threshold: 0 }
  );
  io.observe(section);
  const onVisibility = () => (document.hidden ? stop() : start());
  document.addEventListener('visibilitychange', onVisibility);

  // A pinned trigger changes document height → keep triggers accurate.
  ScrollTrigger.refresh();
  if (!document.hidden) start();

  // ── Disposal (full teardown; StrictMode-irrelevant, double-mount-safe) ────
  const handle: TunnelHandle = {
    destroy() {
      if (disposed) return;
      disposed = true;
      stop();
      io.disconnect();
      ro?.disconnect();
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
      trigger.kill(true); // true → revert the pin spacer / inline styles
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => {
        m.map?.dispose();
        m.dispose();
      });
      outer.geo.dispose();
      outer.mat.dispose();
      core.geo.dispose();
      core.mat.dispose();
      renderer.dispose();
      canvas.remove();
      section.dataset.tunnelState = 'fallback'; // hand back to the marquee
      registry.delete(section);
    },
  };

  registry.set(section, handle);
  return handle;
}
