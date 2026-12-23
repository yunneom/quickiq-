import { NextResponse } from 'next/server';
import { withErrorHandling } from '@/lib/api/with-error-handling';
import { getAccountCounts, getReelInsights, listRecentMedia } from '@/lib/social/instagram';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

/**
 * GET → followers plus views / reach / skip rate / watch time / shares for
 * the last 14 posts, straight from Instagram (no database). This is what
 * tells a format that works from one that doesn't.
 *
 * Auth: ADMIN_TOKEN via `x-admin-token`, 404 on mismatch like the other
 * admin routes.
 */
export const GET = withErrorHandling('admin/insights', async (req: Request) => {
  const expected = process.env.ADMIN_TOKEN;
  if (!expected || req.headers.get('x-admin-token') !== expected) {
    return new NextResponse('Not Found', { status: 404 });
  }
  const [account, media] = await Promise.all([getAccountCounts(), listRecentMedia(14)]);
  if (!media.ok) {
    return NextResponse.json({ error: media.reason }, { status: 502 });
  }
  const posts = await Promise.all(
    media.data.map(async (m) => {
      const r = await getReelInsights(m.id);
      return {
        at: m.timestamp,
        title: m.caption?.split('\n')[0].slice(0, 80) ?? '',
        permalink: m.permalink,
        ...(r.ok ? { metrics: r.data } : { reason: r.reason }),
      };
    }),
  );
  return NextResponse.json(
    { account: account.ok ? account.data : { reason: account.reason }, posts },
    { headers: { 'Cache-Control': 'no-store' } },
  );
});
