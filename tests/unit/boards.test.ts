import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { BOARD_GAMES, boardPuzzle, moveName } from '../../lib/boards';
import { inCheck, isMate, legalMoves, matesInOne } from '../../lib/boards/chess';
import { captures, flips, group, omokWins } from '../../lib/boards/stones';
import { peers, solve, sudokuPuzzle } from '../../lib/boards/sudoku';
import { boardSvg } from '../../lib/boards/svg';
import { BOARD_EPOCH, plansForDay } from '../../lib/social/ig-content';
import { boardPop } from '../../lib/social/pop/puzzles';
import { GLYPHS } from '../../lib/social/pop/glyphs';
import { popCoverSvg, popFrameSvg } from '../../lib/social/pop/render';
import { pickComments } from '../../lib/social/comments';
import { threadsPostText } from '../../lib/social/threads-text';
import ko from '../../messages/ko.json';
import en from '../../messages/en.json';

const N = 80;
const many = (g: (typeof BOARD_GAMES)[number]) => Array.from({ length: N }, (_, i) => boardPuzzle(g, i));
/** Build a chess board from FEN placement. */
const fen = (s: string) =>
  s.split('/').flatMap((row) =>
    [...row].flatMap((ch) =>
      /\d/.test(ch)
        ? Array<string>(Number(ch)).fill('')
        : [(ch === ch.toUpperCase() ? 'w' : 'b') + ch.toUpperCase()],
    ),
  );

describe('chess rules', () => {
  it('know the textbook mates and near-mates', () => {
    // Back-rank mate: Ra8#.
    const back = fen('6k1/5ppp/8/8/8/8/8/R5K1');
    assert.deepEqual(matesInOne(back), [{ from: 56, to: 0 }]);
    // Same, but the rook on d8 can take or block: no mate.
    assert.equal(matesInOne(fen('3r2k1/5ppp/8/8/8/8/8/R5K1')).length, 0);
    // Fool's mate, final position (Black gave it, so test White's king).
    assert.ok(isMate(fen('rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR'), 'w'));
    // Stalemate is not mate.
    const stale = fen('7k/5Q2/6K1/8/8/8/8/8');
    assert.equal(legalMoves(stale, 'b').length, 0);
    assert.ok(!inCheck(stale, 'b') && !isMate(stale, 'b'));
    // 20 opening moves.
    assert.equal(legalMoves(fen('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR'), 'w').length, 20);
  });
  it('make puzzles with exactly one mate and a legal start', () => {
    for (const p of many('chess')) {
      assert.deepEqual(matesInOne(p.cells), [{ from: p.from, to: p.answer }], p.id);
      assert.ok(!inCheck(p.cells, 'b') && !inCheck(p.cells, 'w'), p.id);
      assert.ok(isMate(p.after, 'b'), p.id);
      for (const k of ['wK', 'bK']) assert.equal(p.cells.filter((v) => v === k).length, 1);
      assert.ok(![...p.cells.slice(0, 8), ...p.cells.slice(56)].some((v) => v[1] === 'P'), p.id);
      // Nobody has more men than a real game allows.
      assert.ok(p.cells.filter((v) => v === 'wP').length <= 8 && p.cells.filter((v) => v === 'bP').length <= 8);
    }
  });
});

describe('stone puzzles', () => {
  it('omok: one point makes five, for Black, on an even board', () => {
    for (const p of many('omok')) {
      assert.deepEqual(omokWins(9, p.cells, 'b'), [p.answer], p.id);
      assert.equal(p.marks.length, 5, p.id);
      const n = (v: string) => p.cells.filter((c) => c === v).length;
      assert.equal(n('b'), n('w'), p.id);
    }
  });
  it('othello: the answer flips strictly more than every other move', () => {
    for (const p of many('othello')) {
      const counts = p.cells.map((_, i) => flips(8, p.cells, i, 'b').length);
      const best = Math.max(...counts);
      assert.equal(counts[p.answer], best, p.id);
      assert.equal(counts.filter((c) => c > best - 2).length, 1, p.id);
    }
  });
  it('go: one point captures, and every stone on the board is alive', () => {
    for (const p of many('go')) {
      const hits = p.cells.flatMap((_, i) => (captures(9, p.cells, i).length ? [i] : []));
      assert.deepEqual(hits, [p.answer], p.id);
      for (const board of [p.cells, p.after]) {
        board.forEach((v, i) => v && assert.ok(group(9, board, i).liberties.length, p.id));
      }
    }
  });
});

describe('sudoku', () => {
  it('has one solution at every size', () => {
    for (const size of [4, 6, 9] as const) {
      for (let i = 0; i < 25; i++) {
        const { givens, solution } = sudokuPuzzle(i, size);
        assert.equal(solve(size, givens, 2), 1, `${size}/${i}`);
        solution.forEach((n, c) => {
          assert.ok(givens[c] === 0 || givens[c] === n);
          assert.ok(!peers(size, c).some((j) => solution[j] === n));
        });
      }
    }
  });
  it('asks only for a number the board already decides', () => {
    for (const p of many('sudoku')) {
      const seen = new Set(peers(4, p.answer).map((j) => p.cells[j]).filter(Boolean));
      assert.equal(seen.size, 3, p.id);
      assert.ok(!seen.has(p.value), p.id);
    }
  });
});

describe('board reels', () => {
  it('are deterministic and mark the answer only after the clock', () => {
    for (let i = 0; i < 10; i++) {
      const s = boardPop(i);
      assert.deepEqual(boardPop(i), s);
      for (const svg of [popFrameSvg(s, 0), popFrameSvg(s, 9.95), popCoverSvg(s)]) {
        assert.ok(svg.includes('data-board="question"') && !svg.includes('#00B74A'), s.id);
      }
      assert.ok(popFrameSvg(s, 10.5).includes('data-board="answer"'), s.id);
      for (let t = 0; t < 12; t += 0.25) {
        assert.ok(!/NaN|undefined|Infinity/.test(popFrameSvg(s, t)), `${s.id} ${t}`);
      }
      for (const ch of s.headline.join('')) assert.ok(GLYPHS[ch], ch);
    }
  });
  it('alternate with search puzzles and never leak the move', () => {
    const keys = new Set<string>();
    for (let d = BOARD_EPOCH; d < BOARD_EPOCH + 100; d++) {
      const plan = plansForDay(d)[0];
      keys.add(plan.key);
      const board = plan.pop?.kind === 'board' ? plan.pop.board : null;
      assert.equal(board !== null, (d - BOARD_EPOCH) % 2 === 0);
      if (!board || board.game === 'sudoku') continue;
      const move = moveName(board);
      for (const text of [
        plan.caption,
        ...pickComments(d, 0, true),
        threadsPostText(plan, 'https://x.test', 'daily'),
        threadsPostText(plan, 'https://x.test', 'encore'),
      ]) assert.ok(!text.includes(move), `${move}: ${text}`);
    }
    assert.equal(keys.size, 100);
  });
});

describe('puzzle pages', () => {
  it('draw every game without leaking the answer', () => {
    for (const g of BOARD_GAMES) assert.ok(!boardSvg(boardPuzzle(g, 5)).includes('#00B74A'));
  });
  it('have the same copy keys in both languages', () => {
    const keys = (o: object, at = ''): string[] =>
      Object.entries(o).flatMap(([k, v]) => (typeof v === 'object' ? keys(v, `${at}${k}.`) : [at + k]));
    assert.deepEqual(keys(ko.puzzles), keys(en.puzzles));
  });
});
