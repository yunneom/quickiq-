import { chessMove } from './chess';
import { goMove, omokMove, othelloMove } from './stones';
import { sudokuMove } from './sudoku';
import type { BoardGame, BoardPuzzle } from './types';

export * from './types';

const MAKE: Record<BoardGame, (ordinal: number) => BoardPuzzle> = {
  sudoku: sudokuMove,
  chess: chessMove,
  omok: omokMove,
  othello: othelloMove,
  go: goMove,
};

/** The n-th puzzle of a game (n ≥ 0). Same n → same puzzle, always. */
export const boardPuzzle = (game: BoardGame, ordinal: number): BoardPuzzle => MAKE[game](ordinal);

/** "Qh7", "E5" — columns lettered from the left, rows numbered from the bottom. */
export function cellName(size: number, i: number, letters = 'ABCDEFGHI'): string {
  return `${letters[i % size]}${size - Math.floor(i / size)}`;
}

export function moveName(p: BoardPuzzle): string {
  if (p.game === 'sudoku') return p.value;
  // Go boards skip the letter I.
  const cell = cellName(p.size, p.answer, p.game === 'go' ? 'ABCDEFGHJ' : undefined);
  if (p.game !== 'chess') return cell;
  const take = p.cells[p.answer] ? 'x' : '';
  return `${p.value[1]}${take}${cell.toLowerCase()}#`;
}
