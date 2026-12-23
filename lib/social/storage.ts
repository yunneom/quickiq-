import { put } from '@vercel/blob';
import { createSupabaseAdmin, isSupabaseConfigured } from '@/lib/supabase/server';
import { RETENTION_DAYS } from './retention';

/**
 * Public media storage for Instagram publishing.
 *
 * Instagram's ingestion fetcher downloads media from a URL we hand it, so
 * generated videos need a public, stable home. Supabase Storage free tier
 * (1GB) is plenty: a daily ~1–2MB reel is years of headroom.
 *
 * With a Vercel Blob store connected (BLOB_READ_WRITE_TOKEN), published
 * media goes there instead and expires on its own, so posting no longer
 * depends on the Supabase project being healthy.
 *
 * The bucket is created lazily with `public: true` so there is no manual
 * setup step — first cron run provisions it.
 */

const BUCKET = 'ig-media';

export type UploadResult =
  | { ok: true; url: string }
  | { ok: false; reason: string };

/** A public Vercel Blob store is connected to the project. */
export function isBlobConfigured(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN?.trim());
}

export async function uploadPublicMedia(
  path: string,
  buffer: Buffer,
  contentType: string,
): Promise<UploadResult> {
  if (isBlobConfigured()) {
    try {
      const blob = await put(path, buffer, {
        access: 'public',
        contentType,
        allowOverwrite: true,
        ttlDays: RETENTION_DAYS,
      });
      return { ok: true, url: blob.url };
    } catch (err) {
      // Blob locked or misconfigured — Supabase may still work.
      console.error('[storage] blob upload failed:', err);
    }
  }
  if (!isSupabaseConfigured()) {
    return { ok: false, reason: 'supabase_not_configured' };
  }
  try {
    const admin = createSupabaseAdmin();

    // Idempotent provisioning: "already exists" is success, anything else
    // surfaces on upload below anyway.
    await admin.storage.createBucket(BUCKET, { public: true }).catch(() => {});

    const { error } = await admin.storage
      .from(BUCKET)
      .upload(path, buffer, { contentType, upsert: true });
    if (error) return { ok: false, reason: error.message };

    const { data } = admin.storage.from(BUCKET).getPublicUrl(path);
    return { ok: true, url: data.publicUrl };
  } catch (err) {
    return {
      ok: false,
      reason: err instanceof Error ? err.message : 'upload_failed',
    };
  }
}

/** Back-compat convenience for the reel pipeline. */
export function uploadPublicVideo(
  path: string,
  buffer: Buffer,
): Promise<UploadResult> {
  return uploadPublicMedia(path, buffer, 'video/mp4');
}
