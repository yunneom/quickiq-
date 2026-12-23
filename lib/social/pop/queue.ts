import type { IgPostPlan } from '../ig-content';
import prebuilt from './prebuilt.json';

/**
 * Reels rendered ahead of time and shipped as static files in
 * public/reels (`npm run reels:prebuild`). A queued day needs no encode
 * and no storage service: Instagram pulls the file from our own site.
 */

const IDS: ReadonlySet<string> = new Set<string>(prebuilt);

export function prebuiltReel(
  plan: IgPostPlan,
  siteUrl: string,
): { videoUrl: string; coverUrl: string } | null {
  const id = plan.pop?.id;
  if (!id || !IDS.has(id)) return null;
  return { videoUrl: `${siteUrl}/reels/${id}.mp4`, coverUrl: `${siteUrl}/reels/${id}.jpg` };
}

/**
 * Load the queued file back. Doubles as the proof that the public URL
 * works before Instagram is pointed at it.
 */
export async function fetchPrebuilt(
  url: string,
): Promise<{ ok: true; buffer: Buffer; credit?: string } | { ok: false; reason: string }> {
  try {
    const res = await fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(30_000) });
    const type = res.headers.get('content-type') ?? '';
    if (!res.ok || !type.startsWith('video/')) {
      return { ok: false, reason: `prebuilt_http_${res.status}_${type}` };
    }
    return { ok: true, buffer: Buffer.from(await res.arrayBuffer()) };
  } catch (err) {
    return { ok: false, reason: err instanceof Error ? err.message : 'prebuilt_fetch_failed' };
  }
}
