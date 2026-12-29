import { pick, rng, shuffled } from './rng';
import type { BoardPuzzle, Cells } from './types';

/**
 * Just enough chess to prove a mate in one: every piece's moves, checks
 * and legality. No castling, en passant or promotion — the generator
 * never builds a position where one of them could matter.
 *
 * Index 0 is a8, 63 is h1 (White at the bottom).
 */
export type Side = 'w' | 'b';
export interface Move {
  from: number;
  to: number;
}

const ORTHO = [[0, 1], [1, 0], [0, -1], [-1, 0]] as const;
const DIAG = [[1, 1], [1, -1], [-1, 1], [-1, -1]] as const;
const KNIGHT = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]] as const;

const sq = (r: number, c: number) => (r >= 0 && c >= 0 && r < 8 && c < 8 ? r * 8 + c : -1);
const other = (s: Side): Side => (s === 'w' ? 'b' : 'w');

/** Squares the piece on `i` attacks (own pieces included). */
function attacks(cells: Cells, i: number): number[] {
  const [side, kind] = cells[i];
  const r = Math.floor(i / 8);
  const c = i % 8;
  const step = (dirs: ReadonlyArray<readonly [number, number]>) =>
    dirs.map(([a, b]) => sq(r + a, c + b)).filter((j) => j >= 0);
  const slide = (dirs: ReadonlyArray<readonly [number, number]>) =>
    dirs.flatMap(([a, b]) => {
      const out: number[] = [];
      for (let k = 1; ; k++) {
        const j = sq(r + a * k, c + b * k);
        if (j < 0) return out;
        out.push(j);
        if (cells[j]) return out;
      }
    });
  switch (kind) {
    case 'K': return step([...ORTHO, ...DIAG]);
    case 'N': return step(KNIGHT);
    case 'R': return slide(ORTHO);
    case 'B': return slide(DIAG);
    case 'Q': return slide([...ORTHO, ...DIAG]);
    default: return step(side === 'w' ? [[-1, -1], [-1, 1]] : [[1, -1], [1, 1]]);
  }
}

export function inCheck(cells: Cells, side: Side): boolean {
  const king = cells.indexOf(`${side}K`);
  return cells.some((v, i) => v !== '' && v[0] !== side && attacks(cells, i).includes(king));
}

export function play(cells: Cells, m: Move): string[] {
  const out = [...cells];
  out[m.to] = out[m.from];
  out[m.from] = '';
  return out;
}

export function legalMoves(cells: Cells, side: Side): Move[] {
  return cells.flatMap((v, from) => {
    if (v === '' || v[0] !== side) return [];
    let to: number[];
    if (v[1] === 'P') {
      const d = side === 'w' ? -8 : 8;
      const home = side === 'w' ? 6 : 1;
      to = attacks(cells, from).filter((j) => cells[j] && cells[j][0] !== side);
      if (cells[from + d] === '') {
        to.push(from + d);
        if (Math.floor(from / 8) === home && cells[from + 2 * d] === '') to.push(from + 2 * d);
      }
    } else {
      to = attacks(cells, from).filter((j) => cells[j] === '' || cells[j][0] !== side);
    }
    return to.map((t) => ({ from, to: t })).filter((m) => !inCheck(play(cells, m), side));
  });
}

export const isMate = (cells: Cells, side: Side) =>
  inCheck(cells, side) && legalMoves(cells, side).length === 0;

export const matesInOne = (cells: Cells): Move[] =>
  legalMoves(cells, 'w').filter((m) => {
    const next = play(cells, m);
    return inCheck(next, 'b') && isMate(next, 'b');
  });

const ARMIES = [['Q', 'R'], ['Q', 'N'], ['Q', 'B'], ['R', 'R'], ['R', 'N', 'B'], ['Q', 'R', 'N']];

export function chessMove(ordinal: number): BoardPuzzle {
  const rand = rng(ordinal * 6_133 + 29);
  for (;;) {
    const cells: string[] = Array<string>(64).fill('');
    // Two castled-looking kings: a familiar picture, not a random scatter.
    const flip = rand() < 0.3 ? 1 : 0;
    const file = (c: number) => (flip ? 7 - c : c);
    cells[sq(0, file(pick(rand, [6, 7])))] = 'bK';
    cells[sq(7, file(6))] = 'wK';
    for (const c of [5, 6, 7]) {
      if (rand() < 0.75) cells[sq(1, file(c))] = 'bP';
      if (rand() < 0.8) cells[sq(6, file(c))] = 'wP';
    }
    const place = (v: string, rows: readonly number[]) => {
      const free = rows.flatMap((r) =>
        Array.from({ length: 8 }, (_, c) => sq(r, c)).filter((i) => !cells[i]),
      );
      cells[pick(rand, free)] = v;
    };
    if (rand() < 0.6) place('bR', [0]);
    for (const k of shuffled(rand, ['Q', 'N', 'B']).slice(0, 1 + Math.floor(rand() * 2))) {
      place(`b${k}`, [1, 2, 3, 4]);
    }
    for (let k = 0; k < 2; k++) {
      place('bP', [2, 3]);
      place('wP', [4, 5]);
    }
    for (const k of pick(rand, ARMIES)) place(`w${k}`, [1, 2, 3, 4, 5, 6, 7]);
    if (inCheck(cells, 'b') || inCheck(cells, 'w')) continue;
    const mates = matesInOne(cells);
    if (mates.length !== 1) continue;
    const [m] = mates;
    if (cells[m.from] === 'wK' || cells[m.from] === 'wP') continue;
    const after = play(cells, m);
    return {
      id: `chess-${ordinal}`, game: 'chess', size: 8, cells,
      answer: m.to, value: cells[m.from], from: m.from, after, marks: [after.indexOf('bK')],
    };
  }
}
