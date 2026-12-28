'use client';

import Script from 'next/script';
import { usePathname } from 'next/navigation';
import { adsenseClient } from '@/lib/ads/adsense';

/**
 * Loads the AdSense bootstrap only on content pages (home, test
 * landings, type explanations, articles, about). Action-only screens —
 * quiz runners, result-only pages, checkout, thank-you, errors — must
 * not carry ad code: AdSense policy forbids ads on screens without
 * publisher content, and auto ads would otherwise attach there.
 *
 * The home page keeps the script, which is also the page reviewers use
 * to verify ownership.
 */
const EXCLUDED_SEGMENTS = new Set([
  'test',
  'result',
  'checkout',
  'thank-you',
  'admin',
]);

export function AdsenseScript() {
  const pathname = usePathname() ?? '';
  const client = adsenseClient();
  if (!client) return null;
  const segments = pathname.split('/').filter(Boolean);
  if (segments.some((s) => EXCLUDED_SEGMENTS.has(s))) return null;
  return (
    <Script
      id="adsense-loader"
      strategy="afterInteractive"
      src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${client}`}
      crossOrigin="anonymous"
    />
  );
}
