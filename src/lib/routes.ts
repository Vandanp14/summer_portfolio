/**
 * Route helpers.
 *
 * The site deploys under a base path (`/~vpatel4/portfolio`), so a bare
 * `/work` href 404s on the host while working perfectly in dev. Every
 * internal link goes through `route()`.
 */

/** Join a deploy base and a site path. Pure, so it can be unit-tested. */
export function joinBase(base: string, path: string): string {
  const cleanBase = base.replace(/\/+$/, '');
  const cleanPath = path.replace(/^\/+/, '');
  if (!cleanPath) return cleanBase ? `${cleanBase}/` : '/';
  return `${cleanBase}/${cleanPath}`;
}

/** `route('/work')` → `/~vpatel4/portfolio/work` */
export function route(path: string): string {
  return joinBase(import.meta.env.BASE_URL, path);
}

/** True when `current` is `target` or nested beneath it. Both are base-free. */
export function isActive(current: string, target: string): boolean {
  if (target === '/') return current === '/';
  return current === target || current.startsWith(`${target}/`);
}
