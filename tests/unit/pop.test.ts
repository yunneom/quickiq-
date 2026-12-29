import { createHash } from 'node:crypto';
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { POP_EPOCH, plansForDay } from '../../lib/social/ig-content';
import { pickComments } from '../../lib/social/comments';
import { revealComment } from '../../lib/social/reveal';
import { threadsPostText } from '../../lib/social/threads-text';
import { GLYPHS } from '../../lib/social/pop/glyphs';
import { POP_CYCLE, popAnswer, popPuzzle } from '../../lib/social/pop/puzzles';
import { POP, POP_SECONDS, popCoverSvg, popFrameSvg } from '../../lib/social/pop/render';
import { popSoundWav } from '../../lib/social/pop/sound';

const YEAR = Array.from({ length: 365 }, (_, i) => popPuzzle(i));

describe('pop puzzles', () => {
  it('are deterministic, uniquely keyed and never on the outer ring', () => {
    assert.deepEqual(popPuzzle(41), popPuzzle(41));
    assert.equal(new Set(YEAR.map((p) => p.id)).size, YEAR.length);
    for (const p of YEAR) {
      assert.ok(p.oddRow > 0 && p.oddRow < p.rows - 1, p.id);
      assert.ok(p.oddCol > 0 && p.oddCol < p.cols - 1, p.id);
      assert.notEqual(p.base, p.odd, p.id);
    }
  });

  it('spread the answer over the grid instead of favouring one cell', () => {
    const cells = new Set(YEAR.map((p) => `${p.rows}x${p.cols}:${p.oddRow},${p.oddCol}`));
    assert.ok(cells.size > 25, `only ${cells.size} distinct cells`);
  });

  it('draw exactly one different tile', () => {
    for (const p of YEAR.slice(0, POP_CYCLE.length * 8)) {
      // Drop each tile's own position and tilt, keep its artwork: one
      // artwork must appear once, the other everywhere else.
      const body = popCoverSvg(p).split('<g opacity="1.00">')[1];
      const tiles = body
        .split(/<g transform="translate\([^)]*\) rotate\([^)]*\)">/)
        .slice(1)
        .map((t) => t.replace(/<\/svg>$/, '').replace(/(<\/g>)+$/, ''));
      assert.equal(tiles.length, p.rows * p.cols, p.id);
      const counts = new Map<string, number>();
      for (const t of tiles) counts.set(t, (counts.get(t) ?? 0) + 1);
      assert.deepEqual([...counts.values()].sort((a, b) => a - b), [1, tiles.length - 1], p.id);
      assert.equal(counts.get(tiles[p.oddRow * p.cols + p.oddCol]), 1, `${p.id}: answer cell`);
    }
  });

  it('headlines use drawable glyphs and invent no statistic', () => {
    for (const p of YEAR) {
      for (const line of p.headline) {
        assert.ok(line.length <= 14, line);
        for (const ch of line) assert.ok(GLYPHS[ch], `no glyph for ${ch}`);
        assert.ok(!/%|GENIUS|IQ|TOP \d/.test(line), line);
      }
    }
  });
});

describe('pop frames', () => {
  const p = popPuzzle(0);
  it('show the puzzle at frame 0 and mark the answer only after the clock', () => {
    assert.ok(!popFrameSvg(p, 0).includes('#00B74A'));
    assert.ok(!popFrameSvg(p, POP.solveSeconds - 0.05).includes('#00B74A'));
    assert.ok(popFrameSvg(p, POP.solveSeconds + 0.5).includes('#00B74A'));
    assert.ok(!popCoverSvg(p).includes('#00B74A'));
  });

  it('keep the headline and card inside the profile grid crop (y 240-1680)', async () => {
    const { default: sharp } = await import('sharp');
    for (const n of [0, 1, 3, 5, 14]) {
      const { data, info } = await sharp(Buffer.from(popCoverSvg(popPuzzle(n))))
        .removeAlpha()
        .raw()
        .toBuffer({ resolveWithObject: true });
      const bg = data.subarray(0, 3);
      const rowUsed = (y: number) => {
        const row = data.subarray(y * info.width * 3, (y + 1) * info.width * 3);
        for (let i = 0; i < row.length; i++) if (row[i] !== bg[i % 3]) return true;
        return false;
      };
      for (let y = 0; y < 250; y++) assert.ok(!rowUsed(y), `puzzle ${n}: art at y ${y}`);
      for (let y = 1550; y < info.height; y++) assert.ok(!rowUsed(y), `puzzle ${n}: art at y ${y}`);
    }
  });

  it('have finite geometry throughout', () => {
    for (let i = 0; i < POP_SECONDS * 30; i++) {
      assert.ok(!/NaN|undefined|Infinity/.test(popFrameSvg(p, i / 30)), `frame ${i}`);
    }
  });

  it('come with a soundtrack of the same length that is never silent while solving', () => {
    const wav = popSoundWav();
    assert.equal(wav.toString('ascii', 0, 4), 'RIFF');
    assert.equal(wav.length, 44 + 44_100 * 2 * POP_SECONDS);
    for (let s = 0; s < POP.solveSeconds; s += 0.5) {
      let peak = 0;
      const from = 44 + Math.round(s * 44_100) * 2;
      for (let i = from; i < from + 44_100; i += 2) peak = Math.max(peak, Math.abs(wav.readInt16LE(i)));
      assert.ok(peak > 2000, `quiet at ${s}s`);
    }
  });
});

describe('prebuilt queue', () => {
  it('has a video and a cover on disk for every listed puzzle, on real days', async () => {
    const { existsSync, statSync } = await import('node:fs');
    const { default: ids } = await import('../../lib/social/pop/prebuilt.json');
    const planned = new Set(
      Array.from({ length: 400 }, (_, i) => plansForDay(POP_EPOCH + i)[0].pop!.id),
    );
    for (const id of ids) {
      assert.ok(planned.has(id), id);
      assert.ok(statSync(`public/reels/${id}.mp4`).size > 200_000, id);
      assert.ok(existsSync(`public/reels/${id}.jpg`), id);
    }
  });
});

describe('pop cadence', () => {
  it('starts at POP_EPOCH and leaves every earlier day exactly as it was', () => {
    let s = '';
    for (let d = 20600; d < POP_EPOCH; d++) {
      s += plansForDay(d).map((p) => p.key + p.answer).join(',') + ';';
    }
    // Hash of the same days taken before the pop cadence existed.
    assert.equal(createHash('sha256').update(s).digest('hex').slice(0, 16), '28ba1bcc1003f0b7');
    assert.ok(plansForDay(POP_EPOCH)[0].key.startsWith('bait-pop-'));
  });

  it('never states the answer in the caption, comment or Threads text', () => {
    for (let d = POP_EPOCH; d < POP_EPOCH + 60; d++) {
      const plan = plansForDay(d)[0];
      const spec = plan.pop!;
      const texts = [
        plan.caption,
        ...pickComments(d, 0, true),
        threadsPostText(plan, 'https://iq.dailyenterkr.com', 'daily'),
      ];
      for (const t of texts) if (spec.kind !== 'board') assert.ok(!/row \d/i.test(t), t);
      assert.equal(plan.caption.match(/#\w+/g)?.length, 4);
      assert.ok(revealComment(plan)?.includes(popAnswer(spec)));
    }
  });

  it('seeds no engagement bait or invented results', () => {
    const lines = new Set<string>();
    for (let d = 20600; d < 20700; d++) for (const l of pickComments(d, 0)) lines.add(l);
    for (let d = 0; d < 10; d++) for (const l of pickComments(POP_EPOCH + d, 0, true)) lines.add(l);
    for (const l of lines) {
      assert.ok(!/tag someone|send this|comment (a|your)|top \d+%|half our team/i.test(l), l);
    }
  });
});
