import type { BoardPuzzle, Cells } from './types';

/**
 * One drawing for the reel and the website: the board as SVG markup, 100
 * units a cell. The piece shapes are our own, so there is no licence to
 * carry. Sudoku digits come from the caller — the reel has no fonts.
 */

const LINE = 'stroke-linejoin="round" stroke-linecap="round"';

/** Chess piece on a 100×100 box centred on 0,0. */
function piece(code: string): string {
  const white = code[0] === 'w';
  const fill = white ? '#FFFFFF' : '#23262F';
  const edge = white ? '#15161A' : '#0B0C10';
  const shine = white ? '#15161A' : '#FFFFFF';
  const base = '<path d="M-27 39 L-27 31 Q-27 26 -20 26 L20 26 Q27 26 27 31 L27 39Z"/>';
  const body: Record<string, string> = {
    P: '<path d="M-17 26 Q-8 10 -9 -4 L9 -4 Q8 10 17 26Z"/><circle cy="-15" r="14"/>',
    R: '<path d="M-17 26 L-14 -8 L14 -8 L17 26Z"/><path d="M-23 -8 L-23 -34 L-12 -34 L-12 -26 L-5 -26 L-5 -34 L5 -34 L5 -26 L12 -26 L12 -34 L23 -34 L23 -8Z"/>',
    N: '<path d="M-20 26 Q-20 8 -2 -2 Q-12 2 -21 5 Q-31 7 -32 -2 Q-26 -14 -16 -24 L-14 -38 L-4 -30 Q24 -26 23 26Z"/>',
    B: '<path d="M-18 26 Q-10 16 -11 10 L11 10 Q10 16 18 26Z"/><path d="M0 -33 Q24 -10 13 10 L-13 10 Q-24 -10 0 -33Z"/><circle cy="-37" r="6"/>',
    Q: '<path d="M-19 26 L-31 -20 L-14 -2 L-11 -29 L0 -5 L11 -29 L14 -2 L31 -20 L19 26Z"/><circle cx="-32" cy="-23" r="6"/><circle cx="-11" cy="-33" r="6"/><circle cx="11" cy="-33" r="6"/><circle cx="32" cy="-23" r="6"/>',
    K: '<path d="M-5 -24 L-5 -31 L-12 -31 L-12 -39 L-5 -39 L-5 -46 L5 -46 L5 -39 L12 -39 L12 -31 L5 -31 L5 -24Z"/><path d="M-18 26 Q-38 2 -26 -12 Q-14 -24 0 -10 Q14 -24 26 -12 Q38 2 18 26Z"/>',
  };
  const detail: Record<string, string> = {
    N: `<circle cx="-11" cy="-15" r="3.5" fill="${shine}"/>`,
    B: `<path d="M0 -20 L0 0 M-8 -10 L8 -10" fill="none" stroke="${shine}" stroke-width="4"/>`,
    K: `<path d="M0 -8 L0 20" fill="none" stroke="${shine}" stroke-width="4"/>`,
  };
  return `<g fill="${fill}" stroke="${edge}" stroke-width="4.5" ${LINE}>${body[code[1]]}${base}</g>${detail[code[1]] ?? ''}`;
}

function stone(v: string): string {
  return v === 'b'
    ? '<circle r="43" fill="#17181D"/><path d="M-24 -18 Q-14 -32 4 -32" fill="none" stroke="#5B5F6B" stroke-width="6" stroke-linecap="round"/>'
    : '<circle r="42" fill="#FFFFFF" stroke="#15161A" stroke-width="4"/>';
}

export type Digit = (s: string, cx: number, cy: number, size: number, fill: string) => string;

const noDigit: Digit = () => '';

function background(p: BoardPuzzle): string {
  const n = p.size;
  const w = n * 100;
  let out = '';
  if (p.game === 'chess') {
    out = `<rect width="${w}" height="${w}" fill="#EFE3C8"/>`;
    for (let i = 0; i < n * n; i++) {
      const r = Math.floor(i / n);
      const c = i % n;
      if ((r + c) % 2) out += `<rect x="${c * 100}" y="${r * 100}" width="100" height="100" fill="#7FA65A"/>`;
    }
    return out;
  }
  if (p.game === 'sudoku') {
    out = `<rect width="${w}" height="${w}" fill="#FFFFFF"/>`;
    for (let k = 0; k <= n; k++) {
      const thick = k % 2 === 0 ? 9 : 3;
      out += `<path d="M${k * 100} 0 V${w} M0 ${k * 100} H${w}" stroke="#15161A" stroke-width="${thick}" stroke-linecap="square"/>`;
    }
    return out;
  }
  if (p.game === 'othello') {
    out = `<rect width="${w}" height="${w}" fill="#1E9B57"/>`;
    for (let k = 0; k <= n; k++) {
      out += `<path d="M${k * 100} 0 V${w} M0 ${k * 100} H${w}" stroke="#0B4F2B" stroke-width="4"/>`;
    }
    return out;
  }
  // Go and omok are played on the crossings.
  out = `<rect width="${w}" height="${w}" fill="#E9B764"/>`;
  for (let k = 0; k < n; k++) {
    const m = k * 100 + 50;
    out += `<path d="M${m} 50 V${w - 50} M50 ${m} H${w - 50}" stroke="#6B4A1B" stroke-width="4" stroke-linecap="square"/>`;
  }
  for (const [r, c] of [[2, 2], [2, 6], [4, 4], [6, 2], [6, 6]]) {
    out += `<circle cx="${c * 100 + 50}" cy="${r * 100 + 50}" r="9" fill="#6B4A1B"/>`;
  }
  return out;
}

function pieces(p: BoardPuzzle, cells: Cells, digit: Digit, skip: number): string {
  let out = '';
  cells.forEach((v, i) => {
    if (!v || i === skip) return;
    const x = (i % p.size) * 100 + 50;
    const y = Math.floor(i / p.size) * 100 + 50;
    out +=
      p.game === 'sudoku'
        ? digit(v, x, y, 74, '#15161A')
        : `<g transform="translate(${x} ${y})">${p.game === 'chess' ? piece(v) : stone(v)}</g>`;
  });
  return out;
}

const GOOD = '#00B74A';

/**
 * `reveal` 0 shows the question; above 0 the answer has been played, and
 * 0→1 grows it into place.
 */
export function boardSvg(p: BoardPuzzle, reveal = 0, digit: Digit = noDigit): string {
  const n = p.size;
  const xy = (i: number) => [(i % n) * 100 + 50, Math.floor(i / n) * 100 + 50] as const;
  const [ax, ay] = xy(p.answer);
  const bg = background(p);

  if (reveal <= 0) {
    const ask =
      p.game === 'sudoku'
        ? `<rect x="${ax - 44}" y="${ay - 44}" width="88" height="88" rx="12" fill="#FFE600"/>${digit('?', ax, ay, 74, '#E3001B')}`
        : '';
    return `<g data-board="question">${bg}${ask}${pieces(p, p.cells, digit, -1)}</g>`;
  }

  const grow = 1 + 0.35 * Math.max(0, 1 - reveal);
  let under = '';
  let over = '';
  if (p.game === 'chess' && p.from !== undefined) {
    const [fx, fy] = xy(p.from);
    under = `<rect x="${fx - 50}" y="${fy - 50}" width="100" height="100" fill="#FFE600" opacity="0.75"/><rect x="${ax - 50}" y="${ay - 50}" width="100" height="100" fill="#FFE600"/>`;
    const [kx, ky] = xy(p.marks[0]);
    under += `<rect x="${kx - 50}" y="${ky - 50}" width="100" height="100" fill="#FF3B2F" opacity="0.85"/>`;
  } else if (p.game === 'go') {
    // The captured stones fade where they stood.
    for (const m of p.marks) {
      const [x, y] = xy(m);
      over += `<g transform="translate(${x} ${y})" opacity="${(1 - 0.7 * Math.min(1, reveal)).toFixed(2)}">${stone('w')}</g><path d="M${x - 20} ${y - 20} L${x + 20} ${y + 20} M${x + 20} ${y - 20} L${x - 20} ${y + 20}" stroke="#E3001B" stroke-width="10" stroke-linecap="round"/>`;
    }
  } else if (p.game !== 'sudoku') {
    for (const m of p.marks) {
      if (m === p.answer) continue;
      const [x, y] = xy(m);
      over += `<circle cx="${x}" cy="${y}" r="15" fill="#FFE600"/>`;
    }
  }
  const played =
    p.game === 'sudoku'
      ? digit(p.value, 0, 0, 74, GOOD)
      : p.game === 'chess'
        ? piece(p.value)
        : stone(p.value);
  const ring = `<circle r="50" fill="none" stroke="${GOOD}" stroke-width="11"/>`;
  return `<g data-board="answer">${bg}${under}${pieces(p, p.after, digit, p.answer)}${over}<g transform="translate(${ax} ${ay}) scale(${grow.toFixed(3)})">${played}${ring}</g></g>`;
}
