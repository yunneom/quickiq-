import { postOrdinal } from './schedule';

/**
 * First-party seed comments.
 *
 * A brand-new account's posts sit at 0 comments. An empty comment
 * section is itself a reach penalty — it reads as "nobody engages here"
 * to both a scrolling viewer and Instagram's ranking, and it removes the
 * social proof that gets a REAL viewer to type a reply. The fix used by
 * essentially every new brand account: the account itself seeds 1-2
 * comments the moment it publishes, openly (never impersonating a
 * follower), nudging the exact behavior we want from real viewers.
 *
 * Never leaks an answer — these are pure engagement/CTA lines, generic
 * enough to fit any bait/shape/question post.
 */

/**
 * First comment: an open question or a plain pointer to the test. No
 * "comment A or B", "tag someone" or "send this" — Instagram names
 * engagement bait as something it may show less.
 */
const CTA_COMMENTS = [
  'What gave it away for you?',
  'How long did this one take you? ⏱️',
  'Full 30-question IQ test is free, link in bio if this hooked you',
  'First guess or second guess?',
  'Want a harder one? The full test is free, link in bio',
];

/** Second comment: a light reaction, never a made-up result. */
const REACTION_COMMENTS = [
  'Some of these look easy and are absolutely not',
  'This is one of our favorites so far',
  'If you got this instantly… okay, show-off 🏆',
  'Look twice before you decide 👀',
];

/** Pop reels show the answer themselves, so one useful line is enough. */
const POP_COMMENTS = [
  'Too easy? The full 30-question test gets harder. Free, link in bio',
  'Which kind of puzzle should we do next? 👀',
  'Seeing it before the clock runs out counts as a win in our book ⏱️',
];

/**
 * Deterministic pair for a given post — same (day, slot) always yields
 * the same two comments, so a retried publish never double-posts a
 * DIFFERENT pair (idempotency matches the rest of the pipeline).
 */
export function pickComments(dayIndex: number, slot: number, pop = false): string[] {
  const ordinal = postOrdinal(dayIndex, slot);
  if (pop) return [POP_COMMENTS[ordinal % POP_COMMENTS.length]];
  const cta = CTA_COMMENTS[ordinal % CTA_COMMENTS.length];
  // Offset so the two lines don't cycle in lockstep against each other.
  const reaction = REACTION_COMMENTS[(ordinal + 3) % REACTION_COMMENTS.length];
  return [cta, reaction];
}
