/**
 * Resolve the canonical absolute site origin (no trailing slash) for
 * absolute-URL contexts that can't read the request host: sitemap.xml,
 * robots.txt, JSON-LD.
 *
 * Fallback order, most-specific first:
 *   1. NEXT_PUBLIC_APP_URL        — explicit operator override (custom domain)
 *   2. VERCEL_PROJECT_PRODUCTION_URL — the project's production domain
 *   3. VERCEL_BRANCH_URL          — stable git-branch alias, preview only
 *   4. VERCEL_URL                 — per-deployment URL (changes every deploy)
 *   5. http://localhost:3000      — local dev
 *
 * Without this, an unset NEXT_PUBLIC_APP_URL made the sitemap emit
 * http://localhost:3000/... URLs, which Google rejects with
 * "Couldn't read sitemap" (the URLs aren't on the property's domain).
 */
/**
 * dailyenterkr.com redirects to www, and iq.dailyenterkr.com serves the
 * same deployment. The AdSense-registered site is dailyenterkr.com, so
 * canonicals/sitemap/robots must name the one host users actually land
 * on (www) — pointing them at the iq subdomain made the sitemap list
 * 138 URLs on a different host than the registered site.
 */
const PRODUCTION_HOSTS = new Set([
  'dailyenterkr.com',
  'www.dailyenterkr.com',
  'iq.dailyenterkr.com',
]);

function normalizeProductionHost(url: string): string {
  try {
    const u = new URL(url);
    if (PRODUCTION_HOSTS.has(u.hostname)) {
      u.protocol = 'https:';
      u.hostname = 'www.dailyenterkr.com';
      u.port = '';
    }
    return u.toString().replace(/\/+$/, '');
  } catch {
    return url.replace(/\/+$/, '');
  }
}

export function getSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (explicit) return normalizeProductionHost(explicit);

  // Production domain first: canonicals, hreflang and og:url must all
  // point at the domain users actually visit. A branch alias here makes
  // every preview deploy an indexable duplicate of production.
  const vercelHost =
    process.env.VERCEL_PROJECT_PRODUCTION_URL ||
    process.env.VERCEL_BRANCH_URL ||
    process.env.VERCEL_URL;
  if (vercelHost)
    return normalizeProductionHost(`https://${vercelHost.replace(/\/+$/, '')}`);

  return 'http://localhost:3000';
}
