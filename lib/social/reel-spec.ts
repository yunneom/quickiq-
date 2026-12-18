/**
 * Shared reel geometry/timing — imported by BOTH the edge frame renderer
 * and the node video builder, so it must stay dependency-free.
 *
 * A reel is built from four stills: a 2s hook dares the viewer over the
 * bait question, the question holds 15s with a timer bar draining beside
 * it (the full solving window), then a 6s AD for the IQ test runs as the
 * "commercial break" once time is up, and the outro closes on GOT IT? +
 * the bio CTA.
 *
 * The ad sits AFTER the clock, never inside it — solving time is never
 * spent on the pitch.
 */
export const REEL = {
  width: 1080,
  height: 1920,
  fps: 30,
} as const;

/** Frame roles, in render order. `f=<index>` on /api/ig/reel-frame. */
export const REEL_FRAMES = [
  // A 2s dare before the clock starts: "TOP 10% BRAIN? PROVE IT" over the
  // bait question itself — the scroll-stopper. The timer only starts on
  // the question frame, so it never eats solving time.
  { key: 'hook', seconds: 2 },
  // 15s: the rotation now favours easy puzzles (see EASY_EPOCH), which
  // don't need 20s — and a shorter reel is also less encode CPU.
  { key: 'question', seconds: 15 },
  { key: 'ad', seconds: 6 },
  { key: 'outro', seconds: 4 },
] as const;

export type ReelFrameKey = (typeof REEL_FRAMES)[number]['key'];

export const REEL_FRAME_COUNT = REEL_FRAMES.length;

export const REEL_DURATION_SECONDS = REEL_FRAMES.reduce(
  (sum, f) => sum + f.seconds,
  0,
);

/**
 * Solving window — the question frame alone. The on-screen timer bar
 * drains across exactly this many seconds and then disappears, so the
 * ad break that follows is bonus screen time, not stolen thinking time.
 */
export const TIMER_SECONDS =
  REEL_FRAMES.find((f) => f.key === 'question')?.seconds ?? 0;

/** Seconds of reel before the question frame (the hook) — the timer starts here. */
export const TIMER_START_SECONDS = REEL_FRAMES.slice(
  0,
  REEL_FRAMES.findIndex((f) => f.key === 'question'),
).reduce((sum, f) => sum + f.seconds, 0);

/** Per-frame hold times, in render order. */
export function reelFrameSchedule(): Array<{ frame: number; seconds: number }> {
  return REEL_FRAMES.map((f, i) => ({ frame: i, seconds: f.seconds }));
}

/** Frame role for an index, clamped to the valid range. */
export function reelFrameKey(index: number): ReelFrameKey {
  const i = Math.min(Math.max(index, 0), REEL_FRAME_COUNT - 1);
  return REEL_FRAMES[i].key;
}
