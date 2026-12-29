/**
 * "Pop" puzzles — search puzzles that fill the frame: a grid of
 * identical tiles with exactly ONE different. The task is readable in a
 * glance with the sound off and needs no English beyond three words.
 *
 * Every puzzle is generated from its ordinal, so the pool never runs out
 * and never repeats, and the answer is known by construction: the odd
 * cell is the only one drawn with the odd variant.
 *
 * Board puzzles (sudoku, chess, omok, othello, go) alternate with them:
 * one move to find, checked by the game's own rules in lib/boards.
 *
 * Pure: the edge card route imports the planner.
 */

import { BOARD_GAMES, boardPuzzle, moveName, type BoardGame, type BoardPuzzle } from '@/lib/boards';
import { rng } from '@/lib/boards/rng';

/** Seconds on the clock. Captions quote it, so it lives with the puzzle. */
export const POP_SOLVE_SECONDS = 6;
/** A move takes longer to see than an odd tile. */
export const BOARD_SOLVE_SECONDS = 10;

export type PopKind = 'icon' | 'number' | 'color' | 'letter';

export type IconName =
  | 'cat'
  | 'smile'
  | 'fish'
  | 'pizza'
  | 'ghost'
  | 'mushroom'
  | 'robot'
  | 'donut';

export interface PopPalette {
  bg: string;
  /** First headline line / second headline line. */
  ink: string;
  accent: string;
}

export interface BoardSpec {
  id: string;
  kind: 'board';
  board: BoardPuzzle;
  headline: readonly [string, string];
  palette: PopPalette;
  title: string;
  explain: string;
}

export type PopSpec = SearchSpec | BoardSpec;

export interface SearchSpec {
  id: string;
  kind: PopKind;
  rows: number;
  cols: number;
  /** 0-based cell of the one different tile. */
  oddRow: number;
  oddCol: number;
  /** Two short upper-case lines; the second is the accent line. */
  headline: readonly [string, string];
  /** What each tile shows: an icon name, text, or a fill colour. */
  base: string;
  odd: string;
  palette: PopPalette;
  /** Caption-side wording. */
  title: string;
  explain: string;
}

/** Saturated flat backgrounds — the opposite of the near-black cards. */
export const PALETTES: readonly PopPalette[] = [
  { bg: '#FFD400', ink: '#111111', accent: '#E3001B' },
  { bg: '#1F4BFF', ink: '#FFFFFF', accent: '#FFE600' },
  { bg: '#FF3B2F', ink: '#FFFFFF', accent: '#FFE600' },
  { bg: '#00C46A', ink: '#0B0B0B', accent: '#FFFFFF' },
  { bg: '#7B2CFF', ink: '#FFFFFF', accent: '#FFE600' },
];

const ICONS: ReadonlyArray<{ name: IconName; plural: string; difference: string }> = [
  { name: 'cat', plural: 'CAT', difference: 'it is winking' },
  { name: 'pizza', plural: 'PIZZA', difference: 'it is missing a slice of pepperoni' },
  { name: 'ghost', plural: 'GHOST', difference: 'its mouth is upside down' },
  { name: 'fish', plural: 'FISH', difference: 'it swims the other way' },
  { name: 'robot', plural: 'ROBOT', difference: 'its antenna leans the other way' },
  { name: 'smile', plural: 'FACE', difference: 'it is not smiling' },
  { name: 'mushroom', plural: 'MUSHROOM', difference: 'it is missing a spot' },
  { name: 'donut', plural: 'DONUT', difference: 'someone took a bite' },
];

/** [repeated, odd] — the odd number is the target named in the headline. */
const NUMBERS: ReadonlyArray<readonly [string, string]> = [
  ['76', '67'],
  ['98', '89'],
  ['52', '25'],
  ['38', '88'],
  ['96', '69'],
  ['17', '71'],
  ['65', '56'],
  ['80', '88'],
];

const LETTERS: ReadonlyArray<readonly [string, string]> = [
  ['O', 'Q'],
  ['E', 'F'],
  ['M', 'N'],
  ['C', 'G'],
  ['B', '8'],
  ['V', 'Y'],
  ['P', 'R'],
  ['S', '5'],
];

/** [repeated, odd] fills — clearly visible, not a colour-blindness test. */
const COLORS: ReadonlyArray<readonly [string, string]> = [
  ['#2F6BFF', '#5080FF'],
  ['#FF4D3D', '#FF6B5E'],
  ['#12B76A', '#38C684'],
  ['#8B3DFF', '#9D5BFF'],
  ['#FF8A00', '#FF9E2E'],
];

/** Icons and numbers lead — the most thumbnail-friendly of the four. */
export const POP_CYCLE: readonly PopKind[] = [
  'icon',
  'number',
  'icon',
  'color',
  'number',
  'letter',
];

/** How many puzzles of `kind` came before position `ordinal`. */
function indexWithinKind(ordinal: number, kind: PopKind): number {
  const perCycle = POP_CYCLE.filter((k) => k === kind).length;
  const r = ordinal % POP_CYCLE.length;
  return (
    Math.floor(ordinal / POP_CYCLE.length) * perCycle +
    POP_CYCLE.slice(0, r).filter((k) => k === kind).length
  );
}

/** The n-th pop puzzle (n ≥ 0). Same n → same puzzle, always. */
export function popPuzzle(ordinal: number): SearchSpec {
  const kind = POP_CYCLE[ordinal % POP_CYCLE.length];
  const nth = indexWithinKind(ordinal, kind);
  const rand = rng(ordinal * 7919 + 17);

  const [rows, cols] =
    kind === 'icon' ? [5, 5] : kind === 'number' ? [7, 5] : kind === 'color' ? [5, 5] : [6, 6];
  // Never the outer ring: the eye starts at the top-left corner and the
  // edges sit closest to Instagram's buttons.
  const oddRow = 1 + Math.floor(rand() * (rows - 2));
  const oddCol = 1 + Math.floor(rand() * (cols - 2));
  const palette = PALETTES[ordinal % PALETTES.length];
  const where = `row ${oddRow + 1}, column ${oddCol + 1}`;
  const common = { id: `pop-${kind}-${ordinal}`, kind, rows, cols, oddRow, oddCol, palette };

  if (kind === 'icon') {
    const icon = ICONS[nth % ICONS.length];
    return {
      ...common,
      headline: ['FIND THE', `ODD ${icon.plural}`],
      base: icon.name,
      odd: `${icon.name}:odd`,
      title: `Find the different ${icon.plural.toLowerCase()}`,
      explain: `The one in ${where}: ${icon.difference}.`,
    };
  }
  if (kind === 'number') {
    const [base, odd] = NUMBERS[nth % NUMBERS.length];
    return {
      ...common,
      headline: ['CAN YOU', `FIND ${odd}?`],
      base,
      odd,
      title: `Find the number ${odd}`,
      explain: `${odd} is in ${where}; every other tile is ${base}.`,
    };
  }
  if (kind === 'letter') {
    const [base, odd] = LETTERS[nth % LETTERS.length];
    return {
      ...common,
      headline: ['CAN YOU', `FIND THE ${odd}?`],
      base,
      odd,
      title: `Find the ${odd}`,
      explain: `The ${odd} is in ${where}; every other tile is ${base}.`,
    };
  }
  const [base, odd] = COLORS[nth % COLORS.length];
  return {
    ...common,
    headline: ['FIND THE', 'ODD COLOR'],
    base,
    odd,
    // A coloured background shifts how the tiles read — keep it neutral.
    palette: { bg: '#111318', ink: '#FFFFFF', accent: '#FFE600' },
    title: 'Find the different color',
    explain: `The lighter tile is in ${where}.`,
  };
}

const BOARD_COPY: Record<
  BoardGame,
  { headline: readonly [string, string]; title: string; explain: (p: BoardPuzzle) => string; bg: number }
> = {
  sudoku: {
    headline: ['WHAT NUMBER', 'GOES HERE?'],
    title: 'Find the missing sudoku number',
    explain: () => 'Its row, column and box already use the other three numbers.',
    bg: 4,
  },
  chess: {
    headline: ['WHITE: MATE', 'IN ONE MOVE'],
    title: 'White to play: checkmate in one move',
    explain: () => 'The king is in check with no legal reply.',
    bg: 1,
  },
  omok: {
    headline: ['BLACK: MAKE', 'FIVE IN A ROW'],
    title: 'Black to play: five in a row in one move',
    explain: () => 'It is the only point that completes five.',
    bg: 2,
  },
  othello: {
    headline: ['BLACK: FLIP', 'THE MOST'],
    title: 'Black to play: flip the most discs',
    explain: (p) => `It flips ${p.marks.length} discs, more than any other move.`,
    bg: 0,
  },
  go: {
    headline: ['BLACK: TAKE', 'THE STONES'],
    title: 'Black to play: capture the white stones',
    explain: (p) => `It fills the last liberty and captures ${p.marks.length} stones.`,
    bg: 3,
  },
};

/** The n-th board puzzle (n ≥ 0): the five games in turn. */
export function boardPop(ordinal: number): BoardSpec {
  const game = BOARD_GAMES[ordinal % BOARD_GAMES.length];
  const board = boardPuzzle(game, Math.floor(ordinal / BOARD_GAMES.length));
  const copy = BOARD_COPY[game];
  return {
    id: `board-${board.id}`,
    kind: 'board',
    board,
    headline: copy.headline,
    palette: PALETTES[copy.bg],
    title: copy.title,
    explain: copy.explain(board),
  };
}

export const solveSeconds = (spec: PopSpec): number =>
  spec.kind === 'board' ? BOARD_SOLVE_SECONDS : POP_SOLVE_SECONDS;

/** Human-readable answer, used by the next-day comment. */
export function popAnswer(spec: PopSpec): string {
  if (spec.kind === 'board') return moveName(spec.board);
  return `row ${spec.oddRow + 1}, column ${spec.oddCol + 1}`;
}
