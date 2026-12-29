import { rng, shuffled } from './rng';
import type { BoardPuzzle } from './types';

export type SudokuSize = 4 | 6 | 9;
/** [rows, columns] of one box. */
export const BOX: Record<SudokuSize, readonly [number, number]> = { 4: [2, 2], 6: [2, 3], 9: [3, 3] };

const boxOf = (size: SudokuSize, r: number, c: number) => {
  const [br, bc] = BOX[size];
  return Math.floor(r / br) * (size / bc) + Math.floor(c / bc);
};

/** Cells sharing a row, column or box with `i`. */
export function peers(size: SudokuSize, i: number): number[] {
  const r = Math.floor(i / size);
  const c = i % size;
  const out: number[] = [];
  for (let j = 0; j < size * size; j++) {
    if (j === i) continue;
    const r2 = Math.floor(j / size);
    const c2 = j % size;
    if (r === r2 || c === c2 || boxOf(size, r, c) === boxOf(size, r2, c2)) out.push(j);
  }
  return out;
}

const PEERS: Record<SudokuSize, number[][]> = {
  4: Array.from({ length: 16 }, (_, i) => peers(4, i)),
  6: Array.from({ length: 36 }, (_, i) => peers(6, i)),
  9: Array.from({ length: 81 }, (_, i) => peers(9, i)),
};

export function candidates(size: SudokuSize, grid: readonly number[], i: number): number[] {
  const used = new Set(PEERS[size][i].map((j) => grid[j]));
  return Array.from({ length: size }, (_, n) => n + 1).filter((n) => !used.has(n));
}

/** Count solutions, stopping at `limit`; `onSolved` sees each one. */
export function solve(
  size: SudokuSize,
  start: readonly number[],
  limit: number,
  order: (list: number[]) => number[] = (l) => l,
  onSolved?: (grid: number[]) => void,
): number {
  const grid = [...start];
  let found = 0;
  const step = (): void => {
    let best = -1;
    let options: number[] = [];
    for (let i = 0; i < grid.length; i++) {
      if (grid[i]) continue;
      const c = candidates(size, grid, i);
      if (best < 0 || c.length < options.length) {
        best = i;
        options = c;
        if (c.length < 2) break;
      }
    }
    if (best < 0) {
      found++;
      onSolved?.([...grid]);
      return;
    }
    for (const n of order(options)) {
      grid[best] = n;
      step();
      if (found >= limit) return;
    }
    grid[best] = 0;
  };
  step();
  return found;
}

const GIVENS: Record<SudokuSize, number> = { 4: 7, 6: 16, 9: 36 };

/** A full puzzle with exactly one solution. 0 marks a blank. */
export function sudokuPuzzle(
  ordinal: number,
  size: SudokuSize,
): { givens: number[]; solution: number[] } {
  const rand = rng(ordinal * 104_729 + size);
  let solution: number[] = [];
  solve(size, Array<number>(size * size).fill(0), 1, (l) => shuffled(rand, l), (g) => {
    solution = g;
  });
  const givens = [...solution];
  let left = givens.length;
  for (const i of shuffled(rand, givens.map((_, k) => k))) {
    if (left <= GIVENS[size]) break;
    const keep = givens[i];
    givens[i] = 0;
    if (solve(size, givens, 2) === 1) left--;
    else givens[i] = keep;
  }
  return { givens, solution };
}

/**
 * "What goes in the box?" on a 4×4: the asked cell has one candidate, and
 * no single row, column or box gives it away on its own.
 */
export function sudokuMove(ordinal: number): BoardPuzzle {
  for (let k = 0; ; k++) {
    const { givens, solution } = sudokuPuzzle(ordinal * 997 + k, 4);
    const ask = givens.findIndex((n, i) => {
      if (n || candidates(4, givens, i).length !== 1) return false;
      const units = [
        (j: number) => Math.floor(j / 4) === Math.floor(i / 4),
        (j: number) => j % 4 === i % 4,
        (j: number) => boxOf(4, Math.floor(j / 4), j % 4) === boxOf(4, Math.floor(i / 4), i % 4),
      ];
      return units.every((u) => givens.filter((g, j) => g && u(j)).length < 3);
    });
    if (ask < 0) continue;
    const cells = givens.map((n) => (n ? String(n) : ''));
    const after = [...cells];
    after[ask] = String(solution[ask]);
    return {
      id: `sudoku-${ordinal}`, game: 'sudoku', size: 4, cells,
      answer: ask, value: String(solution[ask]), after, marks: [ask],
    };
  }
}
