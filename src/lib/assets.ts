/**
 * Resolve a path to a file in `public/` against the configured base path.
 *
 * The site deploys under `/~vpatel4/portfolio`, so a bare `/gallery/x.jpg`
 * would 404 on the host. Astro exposes the base via `import.meta.env.BASE_URL`
 * (always includes a trailing slash). This joins the two safely, tolerating
 * leading/trailing slashes on either side.
 *
 * @example asset('gallery/trip-01.jpg') // → /~vpatel4/portfolio/gallery/trip-01.jpg
 */
export function asset(path: string): string {
  const base = import.meta.env.BASE_URL.replace(/\/+$/, '');
  const clean = path.replace(/^\/+/, '');
  return `${base}/${clean}`;
}
