import { NextResponse } from 'next/server';
import { withErrorHandling } from '@/lib/api/with-error-handling';
import { planForSlot, utcDayIndex } from '@/lib/social/ig-content';
import { listRecentMedia } from '@/lib/social/instagram';
import { prebuiltReel } from '@/lib/social/pop/queue';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * GET → can we post, did we post, what is queued. Works with the
 * database down, which is exactly when it is needed. Public on purpose:
 * it returns only what the public profile shows plus a coarse status,
 * never a token or an error text.
 */
export const GET = withErrorHandling('ig/health', async () => {
  const today = utcDayIndex();
  const media = await listRecentMedia(1);
  const last = media.ok ? media.data[0] : undefined;
  const queued: string[] = [];
  for (let d = today; d < today + 31; d++) {
    const plan = planForSlot(d, 0);
    if (plan && prebuiltReel(plan, '')) {
      queued.push(new Date(d * 86_400_000).toISOString().slice(0, 10));
    }
  }
  return NextResponse.json(
    {
      instagram: media.ok
        ? 'ok'
        : media.reason === 'instagram_not_configured'
          ? 'not_configured'
          : media.reason.startsWith('token_rejected')
            ? 'token_rejected'
            : 'error',
      lastPostAt: last?.timestamp ?? null,
      lastPost: last?.permalink ?? null,
      postedToday: last ? Math.floor(Date.parse(last.timestamp) / 86_400_000) === today : null,
      queued,
    },
    { headers: { 'Cache-Control': 's-maxage=300' } },
  );
});
