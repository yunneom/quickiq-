import { spawn } from 'node:child_process';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import ffmpegPath from 'ffmpeg-static';
import sharp from 'sharp';
import { solveSeconds, type PopSpec } from './puzzles';
import { POP, popSeconds, popCoverSvg, popFrameSvg } from './render';
import { popSoundWav } from './sound';

/**
 * Pop reel → MP4. Node-only (sharp + ffmpeg) — never import from an edge
 * route. Frames are rasterised one ahead and piped to ffmpeg as raw
 * RGB; the flat artwork makes every frame unique at a true 30fps for
 * less CPU than the old 6fps slideshow, which matters on a 4-hour
 * monthly allowance.
 */

const FPS = 30;

export type PopReelResult = { ok: true; buffer: Buffer } | { ok: false; reason: string };

export async function buildPopReel(args: {
  spec: PopSpec;
  /** Optional music bed (MP3) mixed quietly under the ticks. */
  music?: Buffer | null;
  /** Abort between frames once this epoch-ms deadline passes. */
  deadlineAt?: number;
}): Promise<PopReelResult> {
  if (!ffmpegPath) return { ok: false, reason: 'ffmpeg_missing' };
  let dir: string | null = null;
  try {
    dir = await mkdtemp(join(tmpdir(), 'pop-reel-'));
    const wav = join(dir, 'fx.wav');
    const mp3 = join(dir, 'bed.mp3');
    const out = join(dir, 'out.mp4');
    await writeFile(wav, popSoundWav(solveSeconds(args.spec)));
    if (args.music) await writeFile(mp3, args.music);

    const first = await encode(args.spec, { wav, mp3: args.music ? mp3 : null, out }, args.deadlineAt);
    if (first.ok) return { ok: true, buffer: await readFile(out) };
    // A corrupt music file is the one input we don't generate ourselves.
    if (!args.music || first.reason === 'build_deadline_exceeded') return first;
    const retry = await encode(args.spec, { wav, mp3: null, out }, args.deadlineAt);
    return retry.ok ? { ok: true, buffer: await readFile(out) } : retry;
  } catch (err) {
    return { ok: false, reason: err instanceof Error ? err.message : 'pop_build_failed' };
  } finally {
    if (dir) await rm(dir, { recursive: true, force: true }).catch(() => {});
  }
}

async function encode(
  spec: PopSpec,
  io: { wav: string; mp3: string | null; out: string },
  deadlineAt?: number,
): Promise<{ ok: true } | { ok: false; reason: string }> {
  const seconds = popSeconds(spec);
  const audio = io.mp3
    ? [
        '-stream_loop', '-1', '-i', io.mp3,
        '-filter_complex',
        // amix takes its layout from the first input — the ticks are mono.
        `[1:a]aformat=channel_layouts=stereo[fx];[2:a]aformat=sample_rates=44100:channel_layouts=stereo,volume=0.35,afade=t=out:st=${seconds - 0.6}:d=0.6[bed];[fx][bed]amix=inputs=2:duration=first:normalize=0[a]`,
        '-map', '0:v:0', '-map', '[a]',
      ]
    : ['-map', '0:v:0', '-map', '1:a:0'];
  const ff = spawn(
    ffmpegPath as unknown as string,
    [
      '-y', '-loglevel', 'error',
      '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', `${POP.width}x${POP.height}`, '-r', String(FPS), '-i', 'pipe:0',
      '-i', io.wav,
      ...audio,
      // Convert and tag as BT.709: untagged HD is read as 709 by most
      // players, which would shift the flat colours away from the cover.
      '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p',
      '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv',
      '-c:v', 'libx264', '-preset', 'veryfast', '-pix_fmt', 'yuv420p',
      // Constant quality: flat artwork needs a fraction of a fixed bitrate.
      '-crf', '20', '-maxrate', '6000k', '-bufsize', '8000k', '-g', String(FPS),
      '-c:a', 'aac', '-b:a', '128k', '-ar', '44100', '-ac', '2',
      '-t', String(seconds), '-movflags', '+faststart',
      io.out,
    ],
    { stdio: ['pipe', 'ignore', 'pipe'] },
  );

  let stderr = '';
  ff.stderr.on('data', (d: Buffer) => {
    stderr = (stderr + d.toString()).slice(-400);
  });
  let closed = false;
  const done = new Promise<number | null>((resolve) => {
    ff.on('error', (e) => {
      stderr = e.message;
      closed = true;
      resolve(-1);
    });
    ff.on('close', (code) => {
      closed = true;
      resolve(code);
    });
  });
  // EPIPE when ffmpeg dies early — the exit code carries the real reason.
  ff.stdin.on('error', () => {});

  try {
    const frames = seconds * FPS;
    let pending = rasterise(popFrameSvg(spec, 0));
    for (let i = 0; i < frames && !closed; i++) {
      if (deadlineAt && Date.now() > deadlineAt) {
        ff.kill('SIGKILL');
        await done;
        return { ok: false, reason: 'build_deadline_exceeded' };
      }
      const raw = await pending;
      if (i + 1 < frames) pending = rasterise(popFrameSvg(spec, (i + 1) / FPS));
      if (!ff.stdin.write(raw)) {
        await Promise.race([new Promise((r) => ff.stdin.once('drain', r)), done]);
      }
    }
    ff.stdin.end();
    const code = await done;
    return code === 0 ? { ok: true } : { ok: false, reason: `ffmpeg_exit_${code}: ${stderr.trim()}` };
  } catch (err) {
    ff.kill('SIGKILL');
    await done;
    throw err;
  }
}

function rasterise(svg: string): Promise<Buffer> {
  return sharp(Buffer.from(svg)).removeAlpha().raw().toBuffer();
}

/** The cover / still-image version as JPEG (Instagram's documented format). */
export function popCoverJpeg(spec: PopSpec): Promise<Buffer> {
  return sharp(Buffer.from(popCoverSvg(spec))).removeAlpha().jpeg({ quality: 90 }).toBuffer();
}

/** 4:5 crop of the cover for feed images — 9:16 stills are not accepted there. */
export function popStillJpeg(spec: PopSpec): Promise<Buffer> {
  return sharp(Buffer.from(popCoverSvg(spec)))
    .removeAlpha()
    .extract({ left: 0, top: 200, width: 1080, height: 1350 })
    .jpeg({ quality: 90 })
    .toBuffer();
}
