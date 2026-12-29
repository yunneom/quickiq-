export const BOARD_GAMES = ['sudoku', 'chess', 'omok', 'othello', 'go'] as const;
export type BoardGame = (typeof BOARD_GAMES)[number];

/** Row-major cells. '' is empty; stones are 'b'/'w', chess 'wQ', sudoku '3'. */
export type Cells = readonly string[];

/** A one-move puzzle: exactly one cell is right, proven by the rules. */
export interface BoardPuzzle {
  id: string;
  game: BoardGame;
  size: number;
  cells: Cells;
  /** The cell to play on, and what lands there. */
  answer: number;
  value: string;
  /** Chess only: where the piece comes from. */
  from?: number;
  /** The position once the answer is played. */
  after: Cells;
  /** Cells worth lighting up afterwards: the five, the flips, the captures. */
  marks: readonly number[];
}
