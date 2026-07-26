/**
 * toothless.ts — the hand-built parametric Night Fury (Toothless).
 *
 * Carried over from v1 Background3D.js — the geometry builders, toon shading
 * and materials are GOOD and are ported near-verbatim. Only the material HEXES
 * were retuned to the v2 "Night Flight" palette (SITE_PLAN §2):
 *   · tail-fin ember  0xDC2626 → 0xE5484D  (the one meaning-bearing accent)
 *   · eye emissive    0x4ADE80 → 0x57E389  (acid green, dragon-eyes only)
 *   · body stays near-black (0x0B0C0E) so it separates from canvas #0B0B10.
 *
 * Anime-faithful build from primitives: wide flat cranium + blunt snout, two big
 * paddle ear-flaps + small nubs, huge acid-green slit eyes, a sleek panther body
 * + tail as one tapered tube, large bat wings, twin tail fins with ONE ember
 * (the iconic prosthetic). Shaded with MeshToonMaterial + a 3-step gradient ramp
 * for a cel-shaded look. No shadows, ≤4 lights (wired in dragon-flight.ts).
 */
import type * as THREENS from 'three';

// Palette hexes — hardcoded to match the CSS tokens documented in
// README-integration.md (three.js materials can't read CSS custom properties).
export const PALETTE = {
  body: 0x0b0c0e, // near-black panther body (canvas is #0B0B10)
  membrane: 0x0a0a0c, // wing membrane, black with a whisper of ember inner glow
  membraneEmissive: 0x5a1518,
  finEmber: 0xc0272c, // ember tail fin (the prosthetic) — surface
  finEmberEmissive: 0xe5484d, // → plan accent ember #E5484D
  eyeBase: 0x0a2012,
  eyeEmissive: 0x57e389, // → plan eyes #57E389 (acid green)
  pupil: 0x030705,
} as const;

export interface ToothlessRig {
  root: THREENS.Group;
  wingL: THREENS.Group;
  wingR: THREENS.Group;
  wingBaseZ: number;
  head: THREENS.Group;
  materials: Record<string, THREENS.Material>;
  geometries: THREENS.BufferGeometry[];
}

/**
 * 3-step toon ramp (dark → mid → near-full). NearestFilter = hard cel bands.
 * The dark band is a charcoal (not void) so the jet-black body separates from
 * the near-black night background instead of vanishing into it.
 */
export function makeToonGradient(THREE: typeof THREENS): THREENS.DataTexture {
  const data = new Uint8Array([0x54, 0xa6, 0xff]);
  const g = new THREE.DataTexture(data, data.length, 1, THREE.RedFormat);
  g.minFilter = THREE.NearestFilter;
  g.magFilter = THREE.NearestFilter;
  g.generateMipmaps = false;
  g.needsUpdate = true;
  return g;
}

/**
 * Generalized cylinder: a tube swept along a curve with a per-t radius — gives
 * the sleek tapered body+tail as a single smooth mesh (three.TubeGeometry can't
 * taper). Mirrors TubeGeometry's Frenet-frame construction.
 */
function taperedTube(
  THREE: typeof THREENS,
  curve: THREENS.Curve<THREENS.Vector3>,
  radiusFn: (t: number) => number,
  tubularSegments: number,
  radialSegments: number,
): THREENS.BufferGeometry {
  const frames = curve.computeFrenetFrames(tubularSegments, false);
  const P = new THREE.Vector3();
  const pos: number[] = [];
  const nor: number[] = [];
  const idx: number[] = [];
  for (let i = 0; i <= tubularSegments; i++) {
    const t = i / tubularSegments;
    curve.getPointAt(t, P);
    const N = frames.normals[i];
    const B = frames.binormals[i];
    const r = radiusFn(t);
    for (let j = 0; j <= radialSegments; j++) {
      const v = (j / radialSegments) * Math.PI * 2;
      const s = Math.sin(v);
      const c = -Math.cos(v);
      const nx = c * N.x + s * B.x;
      const ny = c * N.y + s * B.y;
      const nz = c * N.z + s * B.z;
      pos.push(P.x + r * nx, P.y + r * ny, P.z + r * nz);
      nor.push(nx, ny, nz);
    }
  }
  for (let i = 1; i <= tubularSegments; i++) {
    for (let j = 1; j <= radialSegments; j++) {
      const a = (radialSegments + 1) * (i - 1) + (j - 1);
      const b = (radialSegments + 1) * i + (j - 1);
      const c = (radialSegments + 1) * i + j;
      const d = (radialSegments + 1) * (i - 1) + j;
      idx.push(a, b, d, b, c, d);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setIndex(idx);
  return g;
}

/** linear-interpolated radius profile from [t, r] keypoints */
function profileFn(keys: [number, number][]): (t: number) => number {
  return (t: number) => {
    for (let i = 1; i < keys.length; i++) {
      if (t <= keys[i][0]) {
        const [t0, r0] = keys[i - 1];
        const [t1, r1] = keys[i];
        const k = (t - t0) / (t1 - t0 || 1);
        return r0 + (r1 - r0) * k;
      }
    }
    return keys[keys.length - 1][1];
  };
}

function ellipsoid(
  THREE: typeof THREENS,
  rx: number,
  ry: number,
  rz: number,
  seg = 20,
): THREENS.BufferGeometry {
  const g = new THREE.SphereGeometry(1, seg, Math.max(12, seg - 4));
  g.scale(rx, ry, rz);
  return g;
}

/** paddle / leaf outline for the big ear-flaps — wide rounded root → soft point */
function paddleShape(THREE: typeof THREENS, len: number, wid: number): THREENS.Shape {
  const s = new THREE.Shape();
  s.moveTo(0, -wid * 0.5);
  s.quadraticCurveTo(len * 0.3, -wid * 0.62, len * 0.62, -wid * 0.3);
  s.quadraticCurveTo(len * 0.92, -wid * 0.1, len, 0);
  s.quadraticCurveTo(len * 0.92, wid * 0.1, len * 0.62, wid * 0.3);
  s.quadraticCurveTo(len * 0.3, wid * 0.62, 0, wid * 0.5);
  s.quadraticCurveTo(-wid * 0.18, 0, 0, -wid * 0.5);
  return s;
}

/**
 * bat-wing membrane silhouette (flat, in XY): shoulder at origin, tip out +X,
 * scalloped 3-web trailing edge sweeping back to the body root.
 */
function wingShape(THREE: typeof THREENS): THREENS.Shape {
  const s = new THREE.Shape();
  s.moveTo(0.0, 0.15);
  s.quadraticCurveTo(1.15, 0.55, 2.35, 0.62);
  s.quadraticCurveTo(3.05, 0.66, 3.35, 0.3); // wingtip
  s.quadraticCurveTo(3.05, 0.18, 2.55, -0.05);
  s.quadraticCurveTo(2.8, -0.28, 2.35, -0.42); // web 1
  s.quadraticCurveTo(2.0, -0.2, 1.65, -0.35);
  s.quadraticCurveTo(1.85, -0.66, 1.35, -0.72); // web 2
  s.quadraticCurveTo(1.0, -0.42, 0.7, -0.52);
  s.quadraticCurveTo(0.8, -0.86, 0.35, -0.8); // web 3
  s.quadraticCurveTo(0.1, -0.45, 0.0, 0.15);
  return s;
}

/** tail fin — shark/paddle fin used twice at the tail tip (one black, one ember) */
function finShape(THREE: typeof THREENS): THREENS.Shape {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.quadraticCurveTo(0.1, 0.55, 0.55, 0.86);
  s.quadraticCurveTo(0.66, 0.9, 0.74, 0.8);
  s.quadraticCurveTo(0.52, 0.5, 0.6, 0.12);
  s.quadraticCurveTo(0.4, 0.16, 0.0, 0.0);
  return s;
}

/**
 * Assembles the dragon. Returns the root Group plus handles for animation
 * (wings + head) and the shared { materials, geometries } for disposal.
 */
export function buildToothless(
  THREE: typeof THREENS,
  gradientMap: THREENS.Texture,
): ToothlessRig {
  const geos: THREENS.BufferGeometry[] = []; // every geometry created, disposed on teardown
  const track = <T extends THREENS.BufferGeometry>(g: T): T => {
    geos.push(g);
    return g;
  };

  const M: Record<string, THREENS.Material> = {};
  const body = new THREE.MeshToonMaterial({ color: PALETTE.body, gradientMap });
  body.emissive = new THREE.Color(0x140606);
  body.emissiveIntensity = 0.1;
  M.body = body;

  // Wings read BLACK — only a whisper of crimson inner glow so the ember rim
  // catches a warm edge, never a red fin.
  const membrane = new THREE.MeshToonMaterial({
    color: PALETTE.membrane,
    gradientMap,
  });
  membrane.emissive = new THREE.Color(PALETTE.membraneEmissive);
  membrane.emissiveIntensity = 0.09;
  membrane.side = THREE.DoubleSide;
  M.membrane = membrane;

  const finEmber = new THREE.MeshToonMaterial({
    color: PALETTE.finEmber,
    gradientMap,
  });
  finEmber.emissive = new THREE.Color(PALETTE.finEmberEmissive);
  finEmber.emissiveIntensity = 0.55;
  finEmber.side = THREE.DoubleSide;
  M.finEmber = finEmber;

  const eye = new THREE.MeshStandardMaterial({
    color: PALETTE.eyeBase,
    roughness: 0.25,
    metalness: 0.0,
  });
  eye.emissive = new THREE.Color(PALETTE.eyeEmissive);
  eye.emissiveIntensity = 2.2;
  M.eye = eye;

  M.pupil = new THREE.MeshBasicMaterial({ color: PALETTE.pupil });

  const root = new THREE.Group();
  const add = (
    geo: THREENS.BufferGeometry,
    mat: THREENS.Material,
    x?: number,
    y?: number,
    z?: number,
    rx?: number,
    ry?: number,
    rz?: number,
    sx?: number,
    sy?: number,
    sz?: number,
  ): THREENS.Mesh => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x || 0, y || 0, z || 0);
    m.rotation.set(rx || 0, ry || 0, rz || 0);
    if (sx !== undefined) m.scale.set(sx, sy as number, sz as number);
    return m;
  };

  // ── BODY + TAIL: one sleek tapered tube along the spine (front +Z, tail -Z) ──
  const spine = new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(0, 0.52, 1.3), // neck base (head sits ahead of this)
      new THREE.Vector3(0, 0.34, 0.66), // chest
      new THREE.Vector3(0, 0.14, -0.05), // mid-belly
      new THREE.Vector3(0, 0.06, -0.72), // hip
      new THREE.Vector3(0, 0.02, -1.45), // tail start
      new THREE.Vector3(0, -0.04, -2.15),
      new THREE.Vector3(0, -0.02, -2.85),
      new THREE.Vector3(0, 0.1, -3.55), // tail tip (lifts slightly)
    ],
    false,
    'catmullrom',
    0.5,
  );
  const radius = profileFn([
    [0.0, 0.3],
    [0.1, 0.52],
    [0.22, 0.62],
    [0.34, 0.6],
    [0.5, 0.46],
    [0.66, 0.3],
    [0.8, 0.18],
    [0.92, 0.09],
    [1.0, 0.02],
  ]);
  root.add(new THREE.Mesh(track(taperedTube(THREE, spine, radius, 60, 16)), M.body));

  // ── HEAD group (wide flat cranium + blunt snout), seated at the neck front ──
  const head = new THREE.Group();
  head.position.set(0, 0.62, 1.72);
  head.rotation.set(0.06, 0, 0);
  head.add(add(track(ellipsoid(THREE, 0.62, 0.46, 0.56)), M.body, 0, 0.02, -0.05)); // cranium
  head.add(add(track(ellipsoid(THREE, 0.44, 0.34, 0.4)), M.body, 0, -0.09, 0.42)); // blunt snout
  head.add(add(track(ellipsoid(THREE, 0.3, 0.24, 0.22)), M.body, 0, -0.11, 0.7)); // nose cap
  head.add(add(track(ellipsoid(THREE, 0.5, 0.26, 0.44)), M.body, 0, -0.22, 0.18)); // jaw / cheeks
  head.add(add(track(ellipsoid(THREE, 0.24, 0.12, 0.2)), M.body, 0.3, 0.2, 0.3)); // brow R
  head.add(add(track(ellipsoid(THREE, 0.24, 0.12, 0.2)), M.body, -0.3, 0.2, 0.3)); // brow L

  // ── EYES: huge acid-green orbs with vertical slit pupils, wide-set ──
  const eyeGeo = track(ellipsoid(THREE, 0.235, 0.275, 0.2, 18));
  const pupilGeo = track(ellipsoid(THREE, 0.055, 0.2, 0.06, 12));
  const eyeAt = (sx: number): THREENS.Group => {
    const eg = new THREE.Group();
    eg.position.set(0.335 * sx, 0.1, 0.4);
    eg.rotation.set(0.06, 0.3 * sx, 0); // gaze slightly forward-down (expressive)
    eg.add(new THREE.Mesh(eyeGeo, M.eye));
    eg.add(add(pupilGeo, M.pupil, 0, 0, 0.17));
    return eg;
  };
  head.add(eyeAt(1));
  head.add(eyeAt(-1));

  // ── EAR FLAPS: 2 big broad paddles splayed up-out-back into a clear V ──
  const flapGeo = track(
    new THREE.ExtrudeGeometry(paddleShape(THREE, 0.86, 0.74), {
      depth: 0.05,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.03,
      bevelSegments: 1,
      steps: 1,
    }),
  );
  const bigFlap = (sx: number): THREENS.Group => {
    const fg = new THREE.Group();
    fg.position.set(0.3 * sx, 0.3, -0.14);
    fg.rotation.set(-0.5, 0.62 * sx, 1.05 * sx); // up, splay out (V), lean back
    fg.add(new THREE.Mesh(flapGeo, M.body));
    return fg;
  };
  head.add(bigFlap(1));
  head.add(bigFlap(-1));

  // ── SMALL ear nubs (4) — flattened little cones near the flap bases ──
  const nubGeo = track(new THREE.ConeGeometry(0.1, 0.34, 8));
  nubGeo.scale(1, 1, 0.5);
  const smallNub = (sx: number, x: number, y: number, z: number, tilt: number) =>
    add(nubGeo, M.body, x, y, z, -0.7, 0, tilt * sx);
  head.add(smallNub(1, 0.16, 0.3, -0.32, 0.7));
  head.add(smallNub(-1, -0.16, 0.3, -0.32, 0.7));
  head.add(smallNub(1, 0.36, 0.14, -0.3, 1.1));
  head.add(smallNub(-1, -0.36, 0.14, -0.3, 1.1));
  root.add(head);

  // ── DORSAL nubs: row of soft nubs along the neck → back → tail ridge ──
  const dorsalGeo = track(new THREE.ConeGeometry(0.07, 0.16, 6));
  const P = new THREE.Vector3();
  const T = new THREE.Vector3();
  for (let i = 0; i <= 18; i++) {
    const t = 0.06 + (i / 18) * 0.9;
    spine.getPointAt(t, P);
    spine.getTangentAt(t, T);
    const nub = new THREE.Mesh(dorsalGeo, M.body);
    nub.scale.setScalar(Math.max(0.35, 1 - t * 0.7));
    nub.position.set(P.x, P.y + radius(t) * 0.96, P.z);
    nub.rotation.x = Math.atan2(T.y, T.z) - 0.15;
    root.add(nub);
  }

  // ── WINGS: large bat wings — extruded membrane + fanned finger struts ──
  const wingMembrane = track(
    new THREE.ExtrudeGeometry(wingShape(THREE), {
      depth: 0.04,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.02,
      bevelSegments: 1,
      steps: 1,
    }),
  );
  const strutGeo = track(new THREE.CapsuleGeometry(0.045, 1.0, 4, 8));
  const fingerTips: [number, number][] = [
    [3.35, 0.3],
    [2.35, -0.42],
    [1.35, -0.72],
    [0.35, -0.8],
  ];
  const buildWing = (): THREENS.Group => {
    const wg = new THREE.Group();
    wg.add(new THREE.Mesh(wingMembrane, M.membrane));
    ([[0, 0.15], ...fingerTips] as [number, number][]).forEach(([tx, ty]) => {
      const len = Math.hypot(tx, ty) || 0.3;
      const st = new THREE.Mesh(strutGeo, M.body);
      st.scale.y = len;
      st.position.set(tx / 2, ty / 2, 0.03);
      st.rotation.z = Math.atan2(ty, tx) - Math.PI / 2;
      wg.add(st);
    });
    return wg;
  };
  const wingR = buildWing();
  const wingL = buildWing();
  wingR.position.set(0.2, 0.58, -0.02); // shoulders high on the mid-back
  wingL.position.set(-0.2, 0.58, -0.02);
  wingL.scale.x = -1; // mirror
  const wingYaw = 0.72;
  const wingPitch = 0.2;
  const wingBaseZ = 0.38; // upswept at rest; flap animates around this
  wingR.rotation.set(wingPitch, -wingYaw, wingBaseZ);
  wingL.rotation.set(wingPitch, wingYaw, -wingBaseZ);
  root.add(wingR);
  root.add(wingL);

  // ── LEGS: 4 short tucked limbs so the belly doesn't float ──
  const thighGeo = track(new THREE.CapsuleGeometry(0.13, 0.28, 4, 8));
  const shinGeo = track(new THREE.CapsuleGeometry(0.09, 0.22, 4, 8));
  const footGeo = track(ellipsoid(THREE, 0.13, 0.08, 0.18, 10));
  const leg = (sx: number, z: number, big: boolean): THREENS.Group => {
    const lg = new THREE.Group();
    const s = big ? 1 : 0.82;
    lg.add(add(thighGeo, M.body, 0, -0.14 * s, 0, 0.5, 0, 0.3 * sx, s, s, s));
    lg.add(add(shinGeo, M.body, 0.1 * sx, -0.32 * s, 0.1, -0.4, 0, 0.2 * sx, s, s, s));
    lg.add(add(footGeo, M.body, 0.14 * sx, -0.42 * s, 0.22, 0, 0, 0, s, s, s));
    lg.position.set(0.24 * sx, -0.02, z);
    return lg;
  };
  root.add(leg(1, 0.3, false), leg(-1, 0.3, false), leg(1, -0.55, true), leg(-1, -0.55, true));

  // ── TAIL FINS: twin fins at the tip — ONE EMBER (prosthetic), ONE BLACK ──
  spine.getPointAt(0.985, P);
  const finGeo = track(
    new THREE.ExtrudeGeometry(finShape(THREE), {
      depth: 0.035,
      bevelEnabled: true,
      bevelThickness: 0.015,
      bevelSize: 0.02,
      bevelSegments: 1,
      steps: 1,
    }),
  );
  const fs = 1.55;
  const finRed = new THREE.Mesh(finGeo, M.finEmber);
  finRed.position.set(P.x, P.y + 0.02, P.z + 0.04);
  finRed.scale.set(fs, fs, fs);
  finRed.rotation.set(0.35, 0, 0.3);
  const finBlack = new THREE.Mesh(finGeo, M.body);
  finBlack.position.set(P.x, P.y + 0.02, P.z + 0.04);
  finBlack.scale.set(fs, -fs, fs);
  finBlack.rotation.set(-0.35, 0, -0.3);
  root.add(finRed, finBlack);

  return { root, wingL, wingR, wingBaseZ, head, materials: M, geometries: geos };
}
