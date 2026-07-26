/**
 * capability.ts — the 3D capability gate.
 *
 * Ported verbatim (behaviour-identical) from the v1 `canRun3D()` in
 * Background3D.js. Refuses WebGL on: reduced-motion, data-saver, 2g radios,
 * low device memory, low core counts, no WebGL context, and software
 * renderers (SwiftShader / llvmpipe). When it refuses, the DragonFlight module
 * returns a no-op handle and NEVER adds the `webgl-live` class — so the SVG
 * poster fallback (styled to hide only when `html.webgl-live` is set) stays up,
 * exactly as in v1.
 */

// The extended Navigator fields (connection / deviceMemory) are not in the
// standard TS DOM lib, so we describe just the slice we read.
interface ConnectionInfo {
  saveData?: boolean;
  effectiveType?: string;
}
interface ExtendedNavigator extends Navigator {
  connection?: ConnectionInfo;
  deviceMemory?: number;
}

/**
 * @param reducedMotionOverride  When the host island already knows the user's
 *   reduced-motion preference (e.g. from an Astro `client:` guard) it can force
 *   the refusal path by passing `true`. `undefined` → we read the media query.
 */
export function canRun3D(reducedMotionOverride?: boolean): boolean {
  if (typeof window === 'undefined') return false;

  const prefersReduced =
    reducedMotionOverride ??
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) return false;

  const nav = navigator as ExtendedNavigator;
  if (nav.connection?.saveData) return false;
  if ((nav.connection?.effectiveType || '4g').match(/2g/)) return false;
  if (typeof nav.deviceMemory === 'number' && nav.deviceMemory < 4) return false;
  if (
    typeof nav.hardwareConcurrency === 'number' &&
    nav.hardwareConcurrency < 4
  ) {
    return false;
  }

  try {
    const c = document.createElement('canvas');
    const gl = (c.getContext('webgl2') ||
      c.getContext('webgl')) as WebGLRenderingContext | null;
    if (!gl) return false;
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    const r = dbg
      ? (gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) as string)
      : '';
    if (/swiftshader|llvmpipe|software/i.test(r)) return false;
  } catch {
    return false;
  }

  return true;
}
