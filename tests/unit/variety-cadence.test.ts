import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  EASY_EPOCH,
  ONE_A_DAY_EPOCH,
  VARIETY_EPOCH,
  eligibleQuestions,
  planForSlot,
  plansForDay,
  riddlePostsForTest,
} from '../../lib/social/ig-content';
import {
  EXTRA_LINE_SPECS,
  EXTRA_SHAPE_POSTS,
  SHAPE_POSTS,
  segmentIntersections,
} from '../../lib/social/shape-quizzes';

const V = VARIETY_EPOCH;
const kindOf = (key: string) =>
  key.startsWith('bait-shape-')
    ? 'shape'
    : key.startsWith('bait-riddle-')
      ? 'riddle'
      : key.startsWith('q-')
        ? 'question'
        : 'text';

describe('variety cadence', () => {
  it('runs shape · question · shape · text · shape · riddle from the epoch', () => {
    const expected = ['shape', 'question', 'shape', 'text', 'shape', 'riddle'];
    for (let n = 0; n < EASY_EPOCH - V; n++) {
      const plans = plansForDay(V + n);
      assert.equal(plans.length, 1);
      assert.equal(kindOf(plans[0].key), expected[n % 6], `day +${n}: ${plans[0].key}`);
    }
  });

  it('leaves every day before the epoch untouched (old 4-day pattern)', () => {
    // The day before the epoch is still a one-a-day plan from the old cycle.
    const before = planForSlot(V - 1, 0);
    assert.ok(before);
    assert.notEqual(kindOf(before.key), 'riddle');
  });

  it('never repeats a shape inside the variety window, new puzzles first', () => {
    const keys: string[] = [];
    for (let d = V; d < EASY_EPOCH; d++) {
      const key = plansForDay(d)[0].key;
      if (kindOf(key) === 'shape') keys.push(key);
    }
    assert.ok(keys.length <= SHAPE_POSTS.length + EXTRA_SHAPE_POSTS.length);
    assert.equal(new Set(keys).size, keys.length);
    // The new puzzles lead: the first shape day is one of them.
    assert.ok(EXTRA_SHAPE_POSTS.some((p) => keys[0] === `bait-shape-${p.id}`), keys[0]);
  });

  it('never repeats a riddle inside the variety window', () => {
    const keys: string[] = [];
    for (let d = V; d < EASY_EPOCH; d++) {
      const key = plansForDay(d)[0].key;
      if (kindOf(key) === 'riddle') keys.push(key);
    }
    assert.ok(keys.length > 0 && keys.length <= riddlePostsForTest().length);
    assert.equal(new Set(keys).size, keys.length);
  });

  it('continues the question pool across the switch without a repeat', () => {
    const pool = eligibleQuestions().length;
    const keys: string[] = [];
    // Only the one-a-day era puts questions in slot 0; stop at its start.
    for (let d = V - 1; d >= ONE_A_DAY_EPOCH && keys.length < Math.floor(pool / 2); d--) {
      const key = plansForDay(d)[0].key;
      if (kindOf(key) === 'question') keys.unshift(key);
    }
    for (let d = V; d < EASY_EPOCH && keys.length < pool; d++) {
      const key = plansForDay(d)[0].key;
      if (kindOf(key) === 'question') keys.push(key);
    }
    assert.equal(new Set(keys).size, keys.length, keys.join(','));
  });
});

describe('new puzzle integrity', () => {
  it('every riddle names one of its own options and has a unique id', () => {
    const riddles = riddlePostsForTest();
    assert.equal(new Set(riddles.map((r) => r.id)).size, riddles.length);
    for (const r of riddles) {
      assert.ok(r.options.some((o) => o.id === r.answer), r.id);
      assert.equal(new Set(r.options.map((o) => o.text)).size, r.options.length, r.id);
      assert.ok(r.badge && /^[\x20-\x7E]+$/.test(r.badge) && r.badge.length <= 38, r.id);
      const answerText = r.options.find((o) => o.id === r.answer)!.text.toLowerCase();
      // Single letters/digits appear in any sentence — only check real words.
      if (answerText.length >= 3) assert.ok(!r.hook.toLowerCase().includes(answerText), `${r.id} hook leaks the answer`);
    }
  });

  it('new line puzzles keep crossings far enough apart to count', () => {
    for (const spec of EXTRA_LINE_SPECS) {
      const pts = segmentIntersections(spec.lines);
      for (let i = 0; i < pts.length; i++)
        for (let j = i + 1; j < pts.length; j++)
          assert.ok(Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]) > 50, spec.id);
    }
  });

  it('extra shape answers are one of their options and ids do not clash with the originals', () => {
    const ids = new Set(SHAPE_POSTS.map((p) => p.id));
    for (const p of EXTRA_SHAPE_POSTS) {
      assert.ok(!ids.has(p.id), p.id);
      assert.ok(p.options.some((o) => o.id === p.answer), p.id);
    }
  });
});

describe('easy cadence', () => {
  it('runs shape · question · riddle · shape · text · riddle from EASY_EPOCH', async () => {
    const { EASY_EPOCH } = await import('../../lib/social/ig-content');
    const expected = ['shape', 'question', 'riddle', 'shape', 'text', 'riddle'];
    for (let n = 0; n < 36; n++) {
      assert.equal(kindOf(plansForDay(EASY_EPOCH + n)[0].key), expected[n % 6], `day +${n}`);
    }
  });

  it('serves only easy real questions and every easy shape before repeating', async () => {
    const { EASY_EPOCH, easyShapeCountForTest } = await import('../../lib/social/ig-content');
    const easyIds = new Set(
      eligibleQuestions()
        .filter((q) => q.difficulty <= 3)
        .map((q) => `q-${q.id}`),
    );
    const shapes: string[] = [];
    for (let d = EASY_EPOCH; d < EASY_EPOCH + 120; d++) {
      const key = plansForDay(d)[0].key;
      if (kindOf(key) === 'question') assert.ok(easyIds.has(key), key);
      if (kindOf(key) === 'shape' && shapes.length < easyShapeCountForTest()) shapes.push(key);
    }
    assert.equal(new Set(shapes).size, easyShapeCountForTest());
  });

  it('keeps the variety cadence for days before EASY_EPOCH', async () => {
    const { EASY_EPOCH } = await import('../../lib/social/ig-content');
    // Day before the switch is still in the variety 6-day pattern.
    const pattern = ['shape', 'question', 'shape', 'text', 'shape', 'riddle'];
    const d = EASY_EPOCH - 1;
    assert.equal(kindOf(plansForDay(d)[0].key), pattern[(d - V) % 6]);
  });
});

describe('intro hook copy', () => {
  it('asks rather than claims, and fits the frame', async () => {
    const { introHeadlinesForTest, introHook } = await import('../../lib/social/challenge-hook');
    for (const h of introHeadlinesForTest()) {
      assert.ok(h.includes('?'), `${h} should be a question, not a claim`);
      for (const line of h.split('\n')) {
        assert.ok(/^[\x20-\x7E]+$/.test(line) && line.length <= 14, line);
      }
    }
    assert.match(introHook(1).sub, /^PROVE IT IN \d+ SECONDS$/);
  });
});
