/* ─────────────────────────────────────────────────────────────────────────
   Capability gate — ported verbatim from v1 canRun3D(), typed for TS strict.

   Cheap checks run first and short-circuit, so reduced-motion / mobile /
   data-saver machines never reach the WebGL probe. On any fail the caller
   returns a no-op handle WITHOUT touching the DOM, so the island's
   server-rendered marquee fallback stays exactly as SSR'd.
   ------------------------------------------------------------------------ */
import { MIN_WIDTH } from './config';

interface NavigatorConnection {
  saveData?: boolean;
  effectiveType?: string;
}
type ExtNavigator = Navigator & {
  connection?: NavigatorConnection;
  deviceMemory?: number;
};

export function canRunTunnel(forceReducedMotion?: boolean): boolean {
  if (forceReducedMotion) return false;
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;
  if (typeof window.matchMedia !== 'function') return false; // SSR / very old

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;

  const nav = navigator as ExtNavigator;
  if (nav.connection?.saveData) return false;
  if ((nav.connection?.effectiveType || '4g').includes('2g')) return false;
  if (typeof nav.deviceMemory === 'number' && nav.deviceMemory < 4) return false;
  if (typeof nav.hardwareConcurrency === 'number' && nav.hardwareConcurrency < 4) return false;
  if ((window.innerWidth || 0) < MIN_WIDTH) return false; // narrow → marquee reads better

  // Real WebGL probe last (most expensive; also creates a context).
  try {
    const c = document.createElement('canvas');
    const gl =
      (c.getContext('webgl2') as WebGL2RenderingContext | null) ||
      (c.getContext('webgl') as WebGLRenderingContext | null);
    if (!gl) return false;
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    const renderer = dbg
      ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL))
      : '';
    if (/swiftshader|llvmpipe|software/i.test(renderer)) return false;
  } catch {
    return false;
  }
  return true;
}
