/**
 * Google AdSense integration.
 *
 * The publisher id is public information (it appears in /ads.txt and in
 * the page source of every monetised site), so the registered id is
 * baked in as the default — the same pattern lib/legal/business.ts uses
 * for the seller identity. `NEXT_PUBLIC_ADSENSE_CLIENT` still overrides
 * it when set. Without a client id in production, /ads.txt served an
 * empty body and no AdSense code loaded, which is exactly what the
 * 2026-07 site review flagged ("ads.txt not found").
 *
 * Placement policy (매출 보호):
 *   - ads OK   → free test result pages, type description pages, /tests hub
 *   - ads NEVER → IQ result / checkout / thank-you (the 4,900원 paid funnel;
 *     an ad click worth ~50원 must not cannibalize a 4,900원 conversion)
 */

const DEFAULT_CLIENT = 'ca-pub-5516907473843150';

export function adsenseClient(): string | undefined {
  const v = process.env.NEXT_PUBLIC_ADSENSE_CLIENT?.trim();
  if (v) return v.startsWith('ca-pub-') ? v : undefined;
  return DEFAULT_CLIENT;
}

export function isAdsenseEnabled(): boolean {
  return Boolean(adsenseClient());
}
