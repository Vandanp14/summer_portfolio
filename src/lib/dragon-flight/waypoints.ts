/**
 * waypoints.ts — the waypoint TYPES + pure interpolation math.
 *
 * The WAYPOINTS *data* lives at the top of dragon-flight.ts (the tuning surface
 * the integrator opens first). This module holds only the shape of a waypoint
 * and the pure `sampleFlight()` sampler, so both can be unit-tested and reused
 * without dragging in three.js / gsap.
 *
 * Design: the dragon flies along a path defined by keyframes on scroll
 * `progress` (0 = document top … 1 = document bottom). Between waypoints we:
 *   · POSITION (x,y,z) → uniform Catmull-Rom through neighbours, sampled at an
 *     eased local parameter → graceful curved swoop arcs, not straight lerps.
 *   · SCALARS (yaw,bank,scale,opacity,flapRate,flapAmp) → smoothstep-eased lerp.
 * A waypoint flagged `absent:true` means "off-stage, do not draw". When BOTH
 * ends of the current segment are absent the sampler reports `visible:false`
 * and the render loop skips all draw work (the v1 dead-zone perf win).
 */

export interface Waypoint {
  /** scroll progress 0..1 at which this pose is exact */
  progress: number;
  /** world position of the dragon wrapper group */
  x: number;
  y: number;
  z: number;
  /** yaw = rotation.y (radians); the 3/4 flying view base is ≈ -0.62 */
  yaw: number;
  /** bank = rotation.z (radians); roll into/out of turns */
  bank: number;
  /** uniform scale multiplier of the wrapper group */
  scale: number;
  /** whole-dragon opacity 0..1 (all shared materials faded together) */
  opacity: number;
  /** wing-flap frequency in Hz (idle sine driver) */
  flapRate: number;
  /** wing-flap amplitude (radians added to wingBaseZ); → 0 folds the wings */
  flapAmp: number;
  /** off-stage marker: both-ends-absent segments are not drawn */
  absent?: boolean;
}

export interface FlightPose {
  x: number;
  y: number;
  z: number;
  yaw: number;
  bank: number;
  scale: number;
  opacity: number;
  flapRate: number;
  flapAmp: number;
  /** false → the render loop should skip drawing this frame (dead zone) */
  visible: boolean;
}

const clamp01 = (v: number): number => (v < 0 ? 0 : v > 1 ? 1 : v);

/** Hermite smoothstep — the eased-lerp curve used for every scalar channel. */
const smoothstep = (t: number): number => {
  const x = clamp01(t);
  return x * x * (3 - 2 * x);
};

const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

/**
 * Uniform Catmull-Rom on one component. p1→p2 is the active segment; p0/p3 are
 * the neighbours that shape the tangents (curvature). `t` is the local 0..1.
 */
const catmullRom = (
  p0: number,
  p1: number,
  p2: number,
  p3: number,
  t: number,
): number => {
  const t2 = t * t;
  const t3 = t2 * t;
  return (
    0.5 *
    (2 * p1 +
      (-p0 + p2) * t +
      (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 +
      (-p0 + 3 * p1 - 3 * p2 + p3) * t3)
  );
};

/**
 * Sample the flight pose at a scroll `progress`. Assumes `waypoints` is sorted
 * ascending by `progress`; clamps outside the range to the end poses.
 */
export function sampleFlight(waypoints: Waypoint[], progress: number): FlightPose {
  const n = waypoints.length;
  const p = clamp01(progress);

  // Clamp to the ends.
  if (n === 0) {
    return {
      x: 0, y: 0, z: 0, yaw: 0, bank: 0, scale: 1,
      opacity: 0, flapRate: 0, flapAmp: 0, visible: false,
    };
  }
  if (p <= waypoints[0].progress) return poseFrom(waypoints[0], waypoints[0]);
  if (p >= waypoints[n - 1].progress)
    return poseFrom(waypoints[n - 1], waypoints[n - 1]);

  // Find the bracketing segment [i, i+1].
  let i = 0;
  while (i < n - 1 && p > waypoints[i + 1].progress) i++;
  const a = waypoints[i];
  const b = waypoints[i + 1];
  const span = b.progress - a.progress || 1;
  const u = (p - a.progress) / span; // raw local 0..1
  const e = smoothstep(u); // eased local

  // Dead zone: both ends off-stage → skip drawing entirely.
  const visible = !(a.absent === true && b.absent === true);

  // Position on a Catmull-Rom curve through the neighbours (eased param).
  const p0 = waypoints[i - 1] ?? a;
  const p3 = waypoints[i + 2] ?? b;

  return {
    x: catmullRom(p0.x, a.x, b.x, p3.x, e),
    y: catmullRom(p0.y, a.y, b.y, p3.y, e),
    z: catmullRom(p0.z, a.z, b.z, p3.z, e),
    yaw: lerp(a.yaw, b.yaw, e),
    bank: lerp(a.bank, b.bank, e),
    scale: lerp(a.scale, b.scale, e),
    opacity: clamp01(lerp(a.opacity, b.opacity, e)),
    flapRate: lerp(a.flapRate, b.flapRate, e),
    flapAmp: lerp(a.flapAmp, b.flapAmp, e),
    visible,
  };
}

/** Endpoint pose (no interpolation) — used when progress is clamped to an end. */
function poseFrom(a: Waypoint, b: Waypoint): FlightPose {
  return {
    x: a.x, y: a.y, z: a.z,
    yaw: a.yaw, bank: a.bank, scale: a.scale,
    opacity: clamp01(a.opacity),
    flapRate: a.flapRate, flapAmp: a.flapAmp,
    visible: !(a.absent === true && b.absent === true),
  };
}
