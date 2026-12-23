import { NextResponse } from 'next/server';
import * as Sentry from '@sentry/nextjs';
import {
  isInstagramConfigured,
  publishImagePost,
  publishReelPost,
  getPublishingQuota,
  findPostToday,
  hasPostedOnDay,
  postComment,
} from '@/lib/social/instagram';
import { pickComments } from '@/lib/social/comments';
import { publishVideoToTikTok } from '@/lib/social/tiktok';
import { uploadYouTubeShort } from '@/lib/social/youtube';
import {
  isThreadsConnected,
  publishImageToThreads,
  publishVideoToThreads,
} from '@/lib/social/threads';
import { threadsPostText } from '@/lib/social/threads-text';
import { alreadyCrossPosted, markCrossPosted } from '@/lib/social/crosspost-ledger';
import { importSeedTracks, readAudioManifest } from '@/lib/social/audio';
import { importClips } from '@/lib/social/clip-sources';
import { readClipManifest } from '@/lib/social/clips';
import { readMuralManifest } from '@/lib/social/murals';
import { writeStatusSnapshot } from '@/lib/social/status';
import { revealDueAnswers } from '@/lib/social/reveal-run';
import { pruneOldMedia } from '@/lib/social/retention';
import {
  FALLBACK_RESERVE_MS,
  MAX_POST_WINDOW_MS,
  MIN_POST_MS,
  MIN_REEL_PUBLISH_MS,
  TOTAL_BUDGET_MS,
} from '@/lib/social/post-budget';
import {
  planForSlot,
  plansForDay,
  utcDayIndex,
  type IgPostPlan,
} from '@/lib/social/ig-content';
import { buildReelVideo } from '@/lib/social/reel';
import { isBlobConfigured, uploadPublicMedia, uploadPublicVideo } from '@/lib/social/storage';
import { popCoverJpeg, popStillJpeg } from '@/lib/social/pop/build';
import { fetchPrebuilt, prebuiltReel } from '@/lib/social/pop/queue';
import sharp from 'sharp';
import { getSiteUrl } from '@/lib/site-url';
import { isSupabaseConfigured, createSupabaseAdmin } from '@/lib/supabase/server';

export const runtime = 'nodejs';
// Reel pipeline: render frames + wasm H.264 encode + upload + Instagram
// video ingestion polling. 300s is the Hobby (fluid) ceiling.
// Next reads this segment config statically, so it must stay a literal —
// post-budget.ts mirrors it as MAX_DURATION_S and a unit test keeps the
// two from drifting apart.
export const maxDuration = 300;

// Time budget inside maxDuration (lib/social/post-budget.ts — a leaf
// module, so the arithmetic below is reachable from a unit test).
// Deadlines are absolute epoch-ms.

// Posts per invocation. The cadence is one post a day (lib/social/
// schedule.ts); the second cron run of the day is the retry that picks
// up a failed or budget-starved first run, not a second post. The cap
// stays at 2 so a legacy day (?d= before the epoch) can still be
// replayed — such a replay takes two invocations whenever its first
// post runs long, which is the same bargain the scheduled path makes.
const MAX_POSTS_PER_RUN = 2;

// A 'publishing' row this old belongs to a run that was killed mid-flight
// (function timeout, crash) — it may be reclaimed.
const STALE_CLAIM_MINUTES = 20;

type PostOutcome = {
  slot: number;
  postKey: string;
  status: 'published' | 'failed' | 'skipped';
  kind?: 'reel' | 'image';
  /** Why the reel gave way to the still card — kept in the flight
   *  recorder, not only in Sentry, so the ledger's image rows explain
   *  themselves. */
  fallbackReason?: string;
  mediaId?: string;
  reason?: string;
  commentsPosted?: number;
  commentNotes?: string[];
  crossPosted?: string[];
  crossPostNotes?: string[];
};

/**
 * Scheduled Instagram posting (Vercel Cron → see vercel.json).
 *
 * Each day has SLOTS_PER_DAY planned posts; a run publishes the ones that
 * are still unclaimed, up to MAX_POSTS_PER_RUN and only while the time
 * budget allows. Whatever doesn't fit is picked up by the next run —
 * that is the retry mechanism, not an error path.
 *
 * Each post publishes as a REEL (countdown-free quiz video) and falls
 * back to the still image if the video pipeline fails BEFORE the publish
 * step — a failed `media_publish` is ambiguous (Instagram may have
 * committed it) so falling back there could double-post.
 *
 * Idempotent by design: `ig_posts.post_key` is unique per (day, slot,
 * plan). A retried/duplicate firing either takes over a dead claim
 * (failed, or stale 'publishing') or skips.
 *
 * Auth: Vercel Cron sends `Authorization: Bearer $CRON_SECRET`.
 *
 * Manual testing (with the same bearer token):
 *   ?d=<dayIndex>   publish a specific day's plans. A FUTURE day
 *                   additionally requires ?test= so it can't consume the
 *                   scheduled slot ahead of time.
 *   ?slot=<n>       publish only that slot.
 *   ?test=<label>   suffix the ledger key so a test post never blocks the
 *                   scheduled one (e.g. ?d=20663&slot=0&test=1)
 */
export async function GET(req: Request) {
  const startedAt = Date.now();
  const secret = process.env.CRON_SECRET?.trim();

  // Distinguish "server has no secret" from "caller sent the wrong one".
  // Neither response reveals the secret.
  if (!secret) {
    return NextResponse.json(
      {
        error: 'cron_secret_not_configured',
        hint: 'Set CRON_SECRET in Vercel (Production) and redeploy — env vars are injected at build time.',
      },
      { status: 503 },
    );
  }

  // Tolerate the whitespace people accidentally paste around the token.
  const auth = req.headers.get('authorization')?.trim();
  const provided = auth?.replace(/^Bearer\s+/i, '').trim();
  if (provided !== secret) {
    return NextResponse.json(
      { error: 'unauthorized', hint: 'CRON_SECRET mismatch.' },
      { status: 401 },
    );
  }

  if (!isInstagramConfigured()) {
    return NextResponse.json({ skipped: 'instagram_not_configured' });
  }

  const { searchParams } = new URL(req.url);
  // NB: Number(null), Number('') and Number(' ') are ALL 0, so "param
  // absent/blank" must be checked explicitly — otherwise the scheduled
  // run (no ?d=) would pin itself to day 0 forever.
  const dRaw = searchParams.get('d')?.trim() ?? null;
  const slotRaw = searchParams.get('slot')?.trim() ?? null;

  const testRaw = searchParams.get('test');
  const testLabel = testRaw?.replace(/[^a-zA-Z0-9-]/g, '') ?? null;
  if (testRaw !== null && !testLabel) {
    // A label that sanitizes to nothing would silently claim the REAL
    // scheduled slot — refuse instead.
    return NextResponse.json(
      { error: 'invalid_test_label', hint: 'Use [a-zA-Z0-9-] characters.' },
      { status: 400 },
    );
  }

  const today = utcDayIndex();
  const day =
    dRaw !== null && dRaw !== '' && Number.isFinite(Number(dRaw))
      ? Math.max(0, Math.trunc(Number(dRaw)))
      : today;

  // Publishing a FUTURE day without a test label would pre-claim that
  // day's postKeys and kill its scheduled run.
  if (day > today && !testLabel) {
    return NextResponse.json(
      {
        error: 'future_day_requires_test',
        hint: `?d=${day} is in the future — add &test=<label> so the scheduled posts are not consumed.`,
      },
      { status: 400 },
    );
  }

  const allPlans = plansForDay(day);
  if (allPlans.length === 0) return NextResponse.json({ skipped: 'no_plan' });

  const onlySlot =
    slotRaw !== null && slotRaw !== '' && Number.isFinite(Number(slotRaw))
      ? Math.trunc(Number(slotRaw))
      : null;
  const slots = allPlans
    .map((plan, slot) => ({ plan, slot }))
    .filter(({ slot }) => onlySlot === null || slot === onlySlot);
  if (slots.length === 0) {
    return NextResponse.json({ skipped: 'slot_out_of_range' });
  }

  const quota = await getPublishingQuota();
  // Quota is checked BEFORE any ledger claim so an exhausted quota never
  // burns the day's unique keys. When the check itself fails we proceed —
  // Instagram enforces the real limit anyway.
  const quotaRemaining = quota.ok
    ? Math.max(0, quota.data.limit - quota.data.used)
    : MAX_POSTS_PER_RUN;
  if (quota.ok && quotaRemaining === 0) {
    return NextResponse.json({ skipped: 'quota_exhausted', ...quota.data });
  }

  // Preflight: one cheap ledger read. If Supabase is down or restricted
  // (HTTP 402 "exceed_storage_size_quota"), skip the whole run — the
  // asset imports and the reel encode are the expensive parts and none
  // of their output could be stored.
  if (isSupabaseConfigured()) {
    const { error: preflight } = await createSupabaseAdmin()
      .from('ig_posts')
      .select('id')
      .limit(1);
    if (preflight) {
      Sentry.captureMessage('ig cron: supabase unavailable', {
        level: 'error',
        tags: { area: 'instagram', step: 'preflight' },
        extra: { message: preflight.message },
      });
      // A project restricted for storage size can still list and delete,
      // so every run works the backlog down instead of waiting for the
      // restriction to lift first.
      const retention = await pruneOldMedia(Date.now() + 40_000).catch(() => null);
      const degraded = await postWithoutSupabase({
        plan: allPlans[0],
        day,
        // Only the plain scheduled post: replays, single slots and test
        // labels all rely on the ledger to stay safe.
        eligible: day === today && !testLabel && onlySlot === null && allPlans.length === 1,
        siteUrl: getSiteUrl(),
        deadlineAt: startedAt + TOTAL_BUDGET_MS,
      });
      return NextResponse.json(
        { supabase: 'unavailable', reason: preflight.message, retention, degraded },
        { status: degraded.status === 'published' ? 200 : 503 },
      );
    }
  }

  const siteUrl = getSiteUrl();
  const hardDeadline = startedAt + TOTAL_BUDGET_MS;
  const budget = Math.min(MAX_POSTS_PER_RUN, quotaRemaining);

  // Soundtrack seeds: pull up to two still-missing operator tracks into
  // the library before posting, on a tight leash — the posting budget
  // owns the rest of the window.
  // Up to 4 per run (the 45s leash is the real bound) so the library
  // refills fast after the placeholder purge.
  const seeds = await importSeedTracks(4, startedAt + 45_000).catch(() => ({
    imported: [] as string[],
    pending: 0,
    notes: ['import_crashed'],
  }));

  // Background footage: top up the clip pool (search → license filter →
  // download → validate → store). One clip per run, bounded so audio +
  // clips can never push the window below one full post (145s). Once the
  // pool hits its per-scene target this is a single manifest read.
  const clips = await importClips(1, startedAt + 125_000).catch(() => ({
    imported: [] as string[],
    scenesShort: [],
    notes: ['import_crashed'],
  }));

  const outcomes: PostOutcome[] = [];
  let publishedCount = 0;

  for (const { plan, slot } of slots) {
    if (publishedCount >= budget) break;
    if (Date.now() > hardDeadline - MIN_POST_MS) {
      outcomes.push({
        slot,
        postKey: buildPostKey(day, slot, plan, testLabel),
        status: 'skipped',
        reason: 'budget_exhausted_next_run_will_take_it',
      });
      break;
    }

    const outcome = await publishSlot({
      day,
      slot,
      plan,
      testLabel,
      siteUrl,
      // Front-load: give the current post a full window (capped) rather
      // than splitting evenly — one solid reel beats two rushed ones, and
      // whatever doesn't fit this run is the next run's first job.
      deadlineAt: Math.min(hardDeadline, Date.now() + MAX_POST_WINDOW_MS),
    });
    outcomes.push(outcome);
    if (outcome.status === 'published') publishedCount += 1;
  }

  // Yesterday's promise. The seed comment says "answer in 24h"; now that
  // today's post is out, reveal the answers on the last few days' posts
  // that have not had one yet. Runs last so it can never eat the publish
  // budget, and never on a test run — a test post gets no public reveal.
  const answerReveals = testLabel
    ? { revealed: [] as string[], notes: ['skipped: test run'] }
    : await revealDueAnswers({ today, deadlineAt: hardDeadline - 10_000 }).catch(
        (err: unknown) => ({
          revealed: [] as string[],
          notes: [err instanceof Error ? err.message : 'reveal_crashed'],
        }),
      );

  // Evening encore — Threads only. The daily reel lands ~00:30 UTC,
  // which is evening in the Americas but morning across India / the
  // Philippines / Indonesia, Threads' biggest English-reading audiences.
  // The second (retry) run lands ~12:30 UTC — 8:30pm in Manila/Jakarta-ish
  // and 6pm in India — so it posts a puzzle from four weeks back to
  // Threads. Threads rewards posting more often than Instagram does, and
  // its audience has not seen the Instagram archive. Scheduled runs only.
  const threadsEncore =
    !testLabel && dRaw === null && onlySlot === null && new Date().getUTCHours() >= 6
      ? await postThreadsEncore({ today, siteUrl, deadlineAt: hardDeadline - 5_000 }).catch(
          (err: unknown) => ({ ok: false as const, reason: err instanceof Error ? err.message : 'encore_crashed' }),
        )
      : null;

  // Storage retention: published reels/cards are never read again, and
  // keeping them all is what pushed Supabase past the free tier. Last,
  // on whatever time is left.
  const retention = testLabel
    ? null
    : await pruneOldMedia(hardDeadline - 3_000).catch((err: unknown) => ({
        deleted: 0,
        notes: [err instanceof Error ? err.message : 'retention_crashed'],
      }));

  const anyFailure = outcomes.some((o) => o.status === 'failed');
  const summary = {
    ok: !anyFailure,
    day,
    published: publishedCount,
    audioImported: seeds.imported,
    audioPending: seeds.pending,
    audioNotes: seeds.notes,
    clipsImported: clips.imported,
    clipScenesShort: clips.scenesShort,
    clipNotes: clips.notes,
    elapsedMs: Date.now() - startedAt,
    outcomes,
    answerReveals,
    ...(threadsEncore ? { threadsEncore } : {}),
    ...(retention ? { retention } : {}),
  };

  // Flight recorder: park the run summary + pool/ledger state at a
  // public URL so a misbehaving run can be diagnosed without Vercel
  // access. Never blocks or fails the response.
  await writeStatusSnapshot({
    at: new Date().toISOString(),
    ...summary,
    pools: await poolCounts(),
    recentLedger: await recentLedger(),
  }).catch(() => {});

  return NextResponse.json(summary, {
    status: anyFailure && publishedCount === 0 ? 502 : 200,
  });
}

/** Current media-library fill state, for the status snapshot. */
async function poolCounts(): Promise<object> {
  try {
    const [audio, clips, murals] = await Promise.all([
      readAudioManifest(),
      readClipManifest(),
      readMuralManifest(),
    ]);
    const clipsByScene: Record<string, number> = {};
    for (const c of clips.clips) {
      clipsByScene[c.scene] = (clipsByScene[c.scene] ?? 0) + 1;
    }
    return { audioTracks: audio.tracks.length, clipsByScene, murals: murals.murals.length };
  } catch {
    return { error: 'pool_read_failed' };
  }
}

/** Last few ledger rows — shows whether recent posts were reels or images. */
async function recentLedger(): Promise<object[]> {
  if (!isSupabaseConfigured()) return [];
  try {
    const admin = createSupabaseAdmin();
    const { data } = await admin
      .from('ig_posts')
      .select('post_key,status,error,image_url,created_at')
      .order('created_at', { ascending: false })
      .limit(6);
    return (data ?? []).map((r) => ({
      ...r,
      // The media URL's extension tells reel (.mp4) from fallback (.jpg).
      kind: r.image_url?.endsWith('.mp4')
        ? 'reel'
        : r.image_url
          ? 'image'
          : 'unknown',
    }));
  } catch {
    return [];
  }
}

function buildPostKey(
  day: number,
  slot: number,
  plan: IgPostPlan,
  testLabel: string | null,
): string {
  return `${day}:${slot}:${plan.key}${testLabel ? `:test-${testLabel}` : ''}`;
}

/**
 * Today's post while Supabase is down: media comes from the queue shipped
 * with the site (public/reels) or goes to Vercel Blob, and Instagram's own list of recent posts stands in for the ledger. If
 * either is missing nothing is built — an encode whose output cannot be
 * stored, or that might double-post, is worse than a missed day.
 */
async function postWithoutSupabase(args: {
  plan: IgPostPlan;
  day: number;
  eligible: boolean;
  siteUrl: string;
  deadlineAt: number;
}): Promise<{ status: string; reason?: string }> {
  if (!args.eligible) return { status: 'skipped', reason: 'needs_ledger' };
  if (!isBlobConfigured() && !prebuiltReel(args.plan, args.siteUrl)) {
    return { status: 'skipped', reason: 'not_prebuilt_and_no_blob_store' };
  }
  const posted = await hasPostedOnDay(args.day);
  if (!posted.ok) return { status: 'skipped', reason: `cannot_verify_today: ${posted.reason}` };
  if (posted.data) return { status: 'skipped', reason: 'already_posted' };
  return publishSlot({
    day: args.day,
    slot: 0,
    plan: args.plan,
    testLabel: null,
    siteUrl: args.siteUrl,
    deadlineAt: args.deadlineAt,
    ledger: false,
  });
}

/** Claim → build → publish → record, for a single slot. */
async function publishSlot(args: {
  day: number;
  slot: number;
  plan: IgPostPlan;
  testLabel: string | null;
  siteUrl: string;
  deadlineAt: number;
  /** False only when Supabase is down and the caller checked Instagram itself. */
  ledger?: boolean;
}): Promise<PostOutcome> {
  const { day, slot, plan, testLabel, siteUrl, deadlineAt } = args;
  const useLedger = args.ledger !== false && isSupabaseConfigured();
  const postKey = buildPostKey(day, slot, plan, testLabel);

  // Claim the slot BEFORE publishing so a concurrent/retried run can't
  // post the same card twice (unique violation → skip/take-over).
  if (useLedger) {
    const admin = createSupabaseAdmin();
    const { error } = await admin
      .from('ig_posts')
      .insert({ post_key: postKey, status: 'publishing' });
    if (error) {
      if (String(error.code) === '23505') {
        // The key exists. Published → done. Failed, or a 'publishing'
        // claim old enough to belong to a killed run → take it over so
        // the next run can rescue the slot. Anything else → a live
        // concurrent run owns it.
        const staleCutoff = new Date(
          Date.now() - STALE_CLAIM_MINUTES * 60_000,
        ).toISOString();
        // created_at is refreshed on take-over so it acts as "claim
        // time": a second concurrent reclaimer re-evaluates its WHERE
        // against the committed row (READ COMMITTED), sees a fresh
        // timestamp, matches nothing, and skips — no double publish.
        const { data: reclaimed } = await admin
          .from('ig_posts')
          .update({
            status: 'publishing',
            error: null,
            created_at: new Date().toISOString(),
          })
          .eq('post_key', postKey)
          // A failure recorded as `ambiguous:` (IG may have committed the
          // post before the response was lost) is never retried: missing
          // a day beats publishing the same reel twice.
          .or(
            `and(status.eq.failed,error.not.like.ambiguous*),and(status.eq.publishing,created_at.lt.${staleCutoff})`,
          )
          .select('id');
        if (!reclaimed || reclaimed.length === 0) {
          return { slot, postKey, status: 'skipped', reason: 'already_posted' };
        }
      } else {
        // Without a claim there is no idempotency and, in practice, no
        // storage either (a restricted Supabase fails both). Building the
        // reel anyway burned ~200 s of CPU per run for an upload that
        // could not happen — twice a day — which is what exhausted the
        // Vercel Hobby CPU quota and took the whole site down. Stop here.
        Sentry.captureMessage('ig cron ledger insert failed', {
          level: 'error',
          tags: { area: 'instagram', step: 'ledger' },
          extra: { postKey, message: error.message },
        });
        return { slot, postKey, status: 'failed', reason: `ledger: ${error.message}` };
      }
    } else if (!testLabel && day === utcDayIndex()) {
      // A fresh claim on today's post does not prove it never went out:
      // an earlier run may have published it while Supabase was down and
      // could not write the row. Instagram knows; adopt what it has. If
      // the lookup itself fails, carry on as before — the ledger is up.
      const live = await findPostToday(day, plan.caption);
      if (live.ok && live.data) {
        await admin
          .from('ig_posts')
          .update({ status: 'published', media_id: live.data.id })
          .eq('post_key', postKey);
        return { slot, postKey, status: 'skipped', reason: 'already_on_instagram' };
      }
    }
  }

  const imageUrl = `${siteUrl}/api/ig/card?d=${day}&s=${slot}`;
  const reelDeadline = deadlineAt - FALLBACK_RESERVE_MS;

  let kind: 'reel' | 'image' = 'reel';
  let fallbackReason: string | undefined;
  let mediaUrl = '';
  // The uploaded reel, kept even when Instagram then falls back to the
  // card — the other platforms still get the video.
  let reelUrl = '';
  let published: Awaited<ReturnType<typeof publishReelPost>>;

  // Pop posts store the cover first: it is needed anyway, and a storage
  // that refuses a small JPEG is not worth a video encode.
  // A reel already shipped with the site needs neither step.
  const queued = prebuiltReel(plan, siteUrl);
  const cover = queued
    ? queued.coverUrl
    : plan.pop
      ? await storeJpeg(`${postKey}-cover`, () => popCoverJpeg(plan.pop!))
      : null;
  const reel: Awaited<ReturnType<typeof buildReelVideo>> = queued
    ? await fetchPrebuilt(queued.videoUrl)
    : plan.pop && !cover
      ? { ok: false, reason: 'cover_not_stored' }
      : await buildReelVideo({
          dayIndex: day,
          slot,
          baseUrl: siteUrl,
          deadlineAt: reelDeadline - MIN_REEL_PUBLISH_MS,
        });
  if (!reel.ok) {
    published = { ok: false, reason: `build:${reel.reason}` };
  } else if (Date.now() > reelDeadline - MIN_REEL_PUBLISH_MS) {
    // Encoding ate the budget — don't start an IG upload we can't finish.
    published = { ok: false, reason: 'budget:no_time_for_reel_publish' };
  } else {
    const upload = queued
      ? { ok: true as const, url: queued.videoUrl }
      : await uploadPublicVideo(`reels/${postKey.replace(/:/g, '-')}.mp4`, reel.buffer);
    if (!upload.ok) {
      published = { ok: false, reason: `upload:${upload.reason}` };
    } else {
      mediaUrl = upload.url;
      reelUrl = upload.url;
      published = await publishReelPost({
        videoUrl: upload.url,
        coverUrl: cover ?? undefined,
        // CC BY footage carries its credit into the caption — that IS
        // the license compliance, so it must never be dropped.
        caption: reel.credit
          ? `${plan.caption}\n\n🎥 ${reel.credit}`
          : plan.caption,
        deadlineAt: reelDeadline,
      });
    }
  }

  // Image fallback is safe only when the reel demonstrably did NOT go
  // out: a `publish:` failure is ambiguous (response lost after IG
  // committed) — falling back there could put both on the grid.
  if (!published.ok && !published.reason.startsWith('publish:')) {
    Sentry.captureMessage('ig cron reel failed — falling back to image', {
      level: 'warning',
      tags: { area: 'instagram', step: 'reel' },
      extra: { postKey, reason: published.reason },
    });
    kind = 'image';
    fallbackReason = published.reason;
    // Instagram's documented image format is JPEG; the card route emits
    // PNG (ImageResponse has no JPEG mode). Re-encode into storage and
    // hand IG the stable JPEG URL instead of the PNG route.
    const jpegUrl = await stillFor(plan, imageUrl, postKey);
    if (!jpegUrl && plan.pop) {
      // The card route only knows a pop puzzle's title, not its picture.
      published = { ok: false, reason: `still_not_stored after ${fallbackReason}` };
    } else {
      mediaUrl = jpegUrl ?? imageUrl;
      published = await publishImagePost({
        imageUrl: mediaUrl,
        caption: plan.caption,
        deadlineAt,
      });
    }
  }

  if (useLedger) {
    const admin = createSupabaseAdmin();
    await admin
      .from('ig_posts')
      .update({
        status: published.ok ? 'published' : 'failed',
        media_id: published.ok ? published.data.id : null,
        error: published.ok
          ? null
          : published.reason.startsWith('publish:')
            ? `ambiguous:${published.reason}`
            : published.reason,
        image_url: mediaUrl,
      })
      .eq('post_key', postKey);
  }

  // Cross-post the SAME reel to TikTok/YouTube/Threads whenever a reel
  // was built and uploaded — whatever Instagram said. Instagram failing
  // (an expired token took it down for two weeks) must not silence the
  // other channels. Best-effort and deduped per platform, because a
  // failed Instagram slot is retried by the next run.
  const { crossPosted, crossPostNotes } =
    useLedger && reel.ok && reelUrl
      ? await crossPostReel({
          postKey,
          plan,
          siteUrl,
          videoUrl: reelUrl,
          video: reel.buffer,
          deadlineAt,
        })
      : { crossPosted: [] as string[], crossPostNotes: [] as string[] };

  if (!published.ok) {
    Sentry.captureMessage('ig cron publish failed', {
      level: 'error',
      tags: { area: 'instagram', step: 'publish' },
      extra: { postKey, reason: published.reason },
    });
    return {
      slot,
      postKey,
      status: 'failed',
      reason: published.reason,
      ...(crossPosted.length ? { crossPosted } : {}),
      ...(crossPostNotes.length ? { crossPostNotes } : {}),
    };
  }

  // Seed engagement — best-effort, must never fail the post itself.
  const commentNotes: string[] = [];
  let commentsPosted = 0;
  for (const message of pickComments(day, slot, Boolean(plan.pop))) {
    const result = await postComment(published.data.id, message).catch(
      (err) => ({ ok: false as const, reason: String(err) }),
    );
    if (result.ok) commentsPosted += 1;
    else commentNotes.push(result.reason);
  }

  return {
    slot,
    postKey,
    status: 'published',
    kind,
    ...(fallbackReason ? { fallbackReason } : {}),
    mediaId: published.data.id,
    commentsPosted,
    ...(commentNotes.length ? { commentNotes } : {}),
    ...(crossPosted.length ? { crossPosted } : {}),
    ...(crossPostNotes.length ? { crossPostNotes } : {}),
  };
}

/** Days back the Threads encore reaches — a multiple of the 4-day cycle. */
const ENCORE_LOOKBACK_DAYS = 28;

async function postThreadsEncore(args: {
  today: number;
  siteUrl: string;
  deadlineAt: number;
}): Promise<{ ok: true; postKey: string; skipped?: string } | { ok: false; reason: string }> {
  const { today, siteUrl, deadlineAt } = args;
  const encoreDay = today - ENCORE_LOOKBACK_DAYS;
  const plan = planForSlot(encoreDay, 0);
  const key = `encore:${today}:${encoreDay}`;
  if (!plan) return { ok: false, reason: 'no_plan' };
  if (deadlineAt - Date.now() < 40_000) return { ok: false, reason: 'no_time_left' };
  if (!(await isThreadsConnected())) return { ok: true, postKey: key, skipped: 'threads_not_connected' };

  const result = await crossPostOnce('threads', key, async () => {
    const cardUrl = `${siteUrl}/api/ig/card?d=${encoreDay}&s=0`;
    const still = await stillFor(plan, cardUrl, `threads-encore-${today}`);
    if (!still && plan.pop) return { ok: false, reason: 'still_not_stored' };
    const imageUrl = still ?? cardUrl;
    const r = await publishImageToThreads({
      imageUrl,
      text: threadsPostText(plan, siteUrl, 'encore'),
      deadlineAt,
    });
    return r.ok ? { ok: true, id: r.postId } : r;
  });
  if (!result.ok) return result;
  return result.skipped ? { ok: true, postKey: key, skipped: 'earlier_run' } : { ok: true, postKey: key };
}

/** Send one platform's copy unless an earlier run already did. */
async function crossPostOnce(
  platform: string,
  key: string,
  send: () => Promise<{ ok: true; id: string } | { ok: false; reason: string }>,
): Promise<{ ok: true; skipped?: boolean } | { ok: false; reason: string }> {
  if (await alreadyCrossPosted(platform, key)) return { ok: true, skipped: true };
  const result = await send().catch((err: unknown) => ({
    ok: false as const,
    reason: err instanceof Error ? err.message : String(err),
  }));
  if (!result.ok) return result;
  await markCrossPosted(platform, key, result.id);
  return { ok: true };
}

async function crossPostReel(args: {
  postKey: string;
  plan: IgPostPlan;
  siteUrl: string;
  videoUrl: string;
  video: Buffer;
  deadlineAt: number;
}): Promise<{ crossPosted: string[]; crossPostNotes: string[] }> {
  const { postKey, plan, siteUrl, videoUrl, video, deadlineAt } = args;
  const crossPosted: string[] = [];
  const crossPostNotes: string[] = [];
  const record = (
    platform: string,
    r: { ok: true; skipped?: boolean } | { ok: false; reason: string },
  ) => {
    if (r.ok) crossPosted.push(r.skipped ? `${platform}(earlier run)` : platform);
    else crossPostNotes.push(`${platform}: ${r.reason}`);
  };

  // Threads first: it is the connected one, and the copy is its own.
  record(
    'threads',
    await crossPostOnce('threads', postKey, async () => {
      const r = await publishVideoToThreads({
        videoUrl,
        text: threadsPostText(plan, siteUrl, 'daily'),
        deadlineAt,
      });
      return r.ok ? { ok: true, id: r.postId } : r;
    }),
  );

  record(
    'tiktok',
    await crossPostOnce('tiktok', postKey, async () => {
      const r = await publishVideoToTikTok({ videoUrl, title: plan.caption, deadlineAt });
      return r.ok ? { ok: true, id: r.publishId } : r;
    }),
  );

  record(
    'youtube',
    await crossPostOnce('youtube', postKey, async () => {
      const r = await uploadYouTubeShort({
        video,
        title: plan.caption.split('\n')[0].slice(0, 100),
        description: `${plan.caption}\n\n#Shorts`,
        deadlineAt,
      });
      return r.ok ? { ok: true, id: r.videoId } : r;
    }),
  );

  return { crossPosted, crossPostNotes };
}

/**
 * Fetch the card PNG and park a JPEG copy in public storage. Returns null
 * on any failure — the caller then falls back to the raw PNG URL, which
 * Instagram has accepted in practice even though JPEG is the documented
 * format.
 */
async function cardAsJpeg(
  imageUrl: string,
  postKey: string,
): Promise<string | null> {
  try {
    const res = await fetch(imageUrl, {
      cache: 'no-store',
      signal: AbortSignal.timeout(20_000),
    });
    if (!res.ok) return null;
    const png = Buffer.from(await res.arrayBuffer());
    return await storeJpeg(postKey, () =>
      sharp(png).flatten({ background: '#0B0E14' }).jpeg({ quality: 90 }).toBuffer(),
    );
  } catch {
    return null;
  }
}

/** The still image for a post: pop puzzles render their own, others use the card. */
function stillFor(plan: IgPostPlan, cardUrl: string, name: string): Promise<string | null> {
  const { pop } = plan;
  return pop ? storeJpeg(name, () => popStillJpeg(pop)) : cardAsJpeg(cardUrl, name);
}

/** Render a JPEG and park it in public storage; null on any failure. */
async function storeJpeg(name: string, render: () => Promise<Buffer>): Promise<string | null> {
  try {
    const upload = await uploadPublicMedia(
      `cards/${name.replace(/:/g, '-')}.jpg`,
      await render(),
      'image/jpeg',
    );
    return upload.ok ? upload.url : null;
  } catch {
    return null;
  }
}
