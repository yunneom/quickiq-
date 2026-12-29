import { pick, rng, shuffled } from './rng';
import type { BoardPuzzle, Cells } from './types';

const DIRS8 = [[0, 1], [1, 0], [1, 1], [1, -1], [0, -1], [-1, 0], [-1, -1], [-1, 1]] as const;
const DIRS4 = [[0, 1], [1, 0], [0, -1], [-1, 0]] as const;

const at = (size: number, r: number, c: number) =>
  r >= 0 && c >= 0 && r < size && c < size ? r * size + c : -1;

function put(cells: Cells, i: number, v: string): string[] {
  const out = [...cells];
  out[i] = v;
  return out;
}

/* ── Omok (gomoku) ─────────────────────────────────────────────── */

/** Longest line through `i` for the stone standing there. */
export function lineThrough(size: number, cells: Cells, i: number): number[] {
  const r = Math.floor(i / size);
  const c = i % size;
  let best: number[] = [i];
  for (const [dr, dc] of DIRS8.slice(0, 4)) {
    const line = [i];
    for (const s of [1, -1]) {
      for (let k = 1; ; k++) {
        const j = at(size, r + dr * k * s, c + dc * k * s);
        if (j < 0 || cells[j] !== cells[i]) break;
        line.push(j);
      }
    }
    if (line.length > best.length) best = line;
  }
  return best;
}

export const omokWins = (size: number, cells: Cells, who: 'b' | 'w'): number[] =>
  cells.flatMap((v, i) =>
    v === '' && lineThrough(size, put(cells, i, who), i).length >= 5 ? [i] : [],
  );

export function omokMove(ordinal: number): BoardPuzzle {
  const size = 9;
  const rand = rng(ordinal * 7_351 + 3);
  for (;;) {
    const cells: string[] = Array<string>(size * size).fill('');
    const [dr, dc] = pick(rand, DIRS8.slice(0, 4));
    const r = Math.floor(rand() * size);
    const c = Math.floor(rand() * size);
    const five = Array.from({ length: 5 }, (_, k) => at(size, r + dr * k, c + dc * k));
    if (five.includes(-1)) continue;
    const gap = five[Math.floor(rand() * 5)];
    for (const i of five) if (i !== gap) cells[i] = 'b';
    // Noise next to stones already there, equal numbers: Black is to move.
    const extra = 3 + Math.floor(rand() * 3);
    const todo = [...Array<string>(extra).fill('b'), ...Array<string>(4 + extra).fill('w')];
    for (const v of shuffled(rand, todo)) {
      const near = cells.flatMap((x, i) => {
        if (x || i === gap) return [];
        const rr = Math.floor(i / size);
        const cc = i % size;
        return DIRS8.some(([a, b]) => cells[at(size, rr + a, cc + b)]) ? [i] : [];
      });
      cells[pick(rand, near)] = v;
    }
    if (cells.some((v, i) => v && lineThrough(size, cells, i).length >= 5)) continue;
    const wins = omokWins(size, cells, 'b');
    if (wins.length !== 1) continue;
    const after = put(cells, wins[0], 'b');
    const line = lineThrough(size, after, wins[0]);
    // Exactly five, so the answer holds under every rule set.
    if (line.length !== 5) continue;
    return {
      id: `omok-${ordinal}`, game: 'omok', size, cells,
      answer: wins[0], value: 'b', after, marks: line,
    };
  }
}

/* ── Othello ───────────────────────────────────────────────────── */

/** Discs that turn if `who` plays `i`; empty means the move is illegal. */
export function flips(size: number, cells: Cells, i: number, who: 'b' | 'w'): number[] {
  if (cells[i]) return [];
  const foe = who === 'b' ? 'w' : 'b';
  const r = Math.floor(i / size);
  const c = i % size;
  return DIRS8.flatMap(([dr, dc]) => {
    const run: number[] = [];
    for (let k = 1; ; k++) {
      const j = at(size, r + dr * k, c + dc * k);
      if (j < 0 || cells[j] === '') return [];
      if (cells[j] === foe) run.push(j);
      else return run;
    }
  });
}

/** Reached by legal play from the opening; one move flips clearly the most. */
export function othelloMove(ordinal: number): BoardPuzzle {
  const size = 8;
  const rand = rng(ordinal * 5_501 + 11);
  for (;;) {
    let cells: string[] = Array<string>(size * size).fill('');
    cells[27] = cells[36] = 'w';
    cells[28] = cells[35] = 'b';
    const plies = 12 + 2 * Math.floor(rand() * 7);
    let stuck = false;
    for (let p = 0; p < plies && !stuck; p++) {
      const who = p % 2 === 0 ? 'b' : 'w';
      const legal = cells.flatMap((_, i) => (flips(size, cells, i, who).length ? [i] : []));
      if (!legal.length) {
        stuck = true;
        break;
      }
      const i = pick(rand, legal);
      const turned = flips(size, cells, i, who);
      cells = put(cells, i, who);
      for (const j of turned) cells[j] = who;
    }
    if (stuck) continue;
    const moves = cells
      .map((_, i) => ({ i, turned: flips(size, cells, i, 'b') }))
      .filter((m) => m.turned.length)
      .sort((a, b) => b.turned.length - a.turned.length);
    if (moves.length < 5 || moves[0].turned.length < 5) continue;
    if (moves[0].turned.length - moves[1].turned.length < 2) continue;
    const after = put(cells, moves[0].i, 'b');
    for (const j of moves[0].turned) after[j] = 'b';
    return {
      id: `othello-${ordinal}`, game: 'othello', size, cells,
      answer: moves[0].i, value: 'b', after, marks: moves[0].turned,
    };
  }
}

/* ── Go (baduk) ────────────────────────────────────────────────── */

export function group(
  size: number,
  cells: Cells,
  i: number,
): { stones: number[]; liberties: number[] } {
  const stones = [i];
  const liberties = new Set<number>();
  for (let k = 0; k < stones.length; k++) {
    const r = Math.floor(stones[k] / size);
    const c = stones[k] % size;
    for (const [dr, dc] of DIRS4) {
      const j = at(size, r + dr, c + dc);
      if (j < 0) continue;
      if (cells[j] === '') liberties.add(j);
      else if (cells[j] === cells[i] && !stones.includes(j)) stones.push(j);
    }
  }
  return { stones, liberties: [...liberties] };
}

/** White stones taken off if Black plays `i`. */
export function captures(size: number, cells: Cells, i: number): number[] {
  if (cells[i]) return [];
  const next = put(cells, i, 'b');
  const taken = new Set<number>();
  next.forEach((v, j) => {
    if (v !== 'w' || taken.has(j)) return;
    const g = group(size, next, j);
    if (g.liberties.length === 0) g.stones.forEach((s) => taken.add(s));
  });
  return [...taken];
}

export function goMove(ordinal: number): BoardPuzzle {
  const size = 9;
  const rand = rng(ordinal * 9_173 + 5);
  for (;;) {
    const cells: string[] = Array<string>(size * size).fill('');
    const grow = (n: number) => {
      const free = cells.flatMap((v, i) => (v === '' ? [i] : []));
      const g = [pick(rand, free)];
      while (g.length < n) {
        const next = g.flatMap((s) =>
          DIRS4.map(([dr, dc]) => at(size, Math.floor(s / size) + dr, (s % size) + dc)),
        ).filter((j) => j >= 0 && cells[j] === '' && !g.includes(j));
        if (!next.length) break;
        g.push(pick(rand, next));
      }
      g.forEach((s) => (cells[s] = 'w'));
      return g[0];
    };
    // The group in trouble, then decoys that still have room to breathe.
    const libs = group(size, cells, grow(2 + Math.floor(rand() * 4))).liberties;
    const open = pick(rand, libs);
    for (const l of libs) if (l !== open) cells[l] = 'b';
    for (let d = 0; d < 2; d++) {
      const g = group(size, cells, grow(2 + Math.floor(rand() * 2)));
      if (g.liberties.length < 3) continue;
      for (const l of shuffled(rand, g.liberties).slice(0, g.liberties.length - 2)) cells[l] = 'b';
    }
    if (cells[open]) continue;
    const alive = cells.every((v, i) => v === '' || group(size, cells, i).liberties.length > 0);
    if (!alive) continue;
    const diff = cells.filter((v) => v === 'b').length - cells.filter((v) => v === 'w').length;
    if (diff < 0 || diff > 6) continue;
    const hits = cells.flatMap((_, i) => (captures(size, cells, i).length ? [i] : []));
    if (hits.length !== 1) continue;
    const taken = captures(size, cells, hits[0]);
    if (taken.length < 2) continue;
    const after = put(cells, hits[0], 'b');
    for (const j of taken) after[j] = '';
    return {
      id: `go-${ordinal}`, game: 'go', size, cells,
      answer: hits[0], value: 'b', after, marks: taken,
    };
  }
}
