import { CAP_HEIGHT, GLYPHS } from './glyphs';
import { boardSvg } from '@/lib/boards/svg';
import {
  POP_SOLVE_SECONDS,
  solveSeconds,
  type BoardSpec,
  type IconName,
  type PopSpec,
  type SearchSpec,
} from './puzzles';

/**
 * Pop reel frames as SVG strings: `popFrameSvg(spec, t)` is the whole
 * picture at second `t`, so motion is plain arithmetic and a frame can
 * be inspected or tested without encoding a video.
 *
 * Two acts, one shot — nothing before the puzzle and nothing after the
 * answer:
 *   0 … SOLVE      the grid, a draining bar and a popping countdown
 *   SOLVE … TOTAL  the answer: everything else fades, the odd tile grows
 * The last frame cuts straight back to the first, so it loops.
 */

// 6s: most people spot the tile in 2–5s, and a clock still running after
// that is dead time — the moment they leave.
export const POP = {
  width: 1080,
  height: 1920,
  solveSeconds: POP_SOLVE_SECONDS,
  revealSeconds: 2,
} as const;
export const POP_SECONDS = POP.solveSeconds + POP.revealSeconds;
/** Whole length of one reel. */
export const popSeconds = (spec: PopSpec): number => solveSeconds(spec) + POP.revealSeconds;

// Everything that matters stays inside the profile grid's 3:4 crop
// (y 240–1680) and above Instagram's caption area.
const CARD = { x: 70, y: 622, w: 940, h: 820, r: 48 };
const HEAD_Y = 302;
const TIMER_Y = 1498;

const GOOD = '#00B74A';

function textWidth(text: string, size: number): number {
  let w = 0;
  for (const ch of text) w += (GLYPHS[ch] ?? GLYPHS['?'])[0];
  return (w * size) / 1000;
}

/** Centred text drawn as outlines; `cy` is the middle of the capitals. */
function text(s: string, cx: number, cy: number, size: number, fill: string): string {
  const k = size / 1000;
  let x = cx - textWidth(s, size) / 2;
  const y = cy + (CAP_HEIGHT * k) / 2;
  let out = '';
  for (const ch of s) {
    const [adv, d] = GLYPHS[ch] ?? GLYPHS['?'];
    if (d) out += `<path transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${k})" d="${d}"/>`;
    x += adv * k;
  }
  return `<g fill="${fill}">${out}</g>`;
}

/** Largest size (≤ max) at which `s` fits in `width`. */
function fit(s: string, width: number, max: number): number {
  return Math.min(max, (width / textWidth(s, 1000)) * 1000);
}

/** Icons on a 100×100 box centred on 0,0. `odd` is the one difference. */
function icon(name: IconName, odd: boolean): string {
  const K = '#15161A';
  const line = `stroke="${K}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;
  const eye = (x: number, y: number, r = 5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${K}"/>`;
  switch (name) {
    case 'cat':
      return `<path d="M-38 -8 L-34 -44 L-14 -28 Q0 -32 14 -28 L34 -44 L38 -8 Q42 38 0 40 Q-42 38 -38 -8Z" fill="#FF9F1C" ${line}/>
        <path d="M-29 -33 L-26 -22 L-19 -27Z M29 -33 L26 -22 L19 -27Z" fill="#FFD6A5"/>
        ${eye(-16, 0, 6)}${odd ? `<path d="M8 1 Q16 8 24 1" fill="none" ${line}/>` : eye(16, 0, 6)}
        <path d="M-5 13 L5 13 L0 19Z" fill="#FF5D73"/><path d="M0 19 Q-8 28 -14 22 M0 19 Q8 28 14 22" fill="none" ${line}/>`;
    case 'smile':
      return `<circle r="42" fill="#FFD21F" ${line}/>${eye(-15, -10, 6)}${eye(15, -10, 6)}
        <path d="${odd ? 'M-20 22 Q0 2 20 22' : 'M-20 10 Q0 32 20 10'}" fill="none" ${line}/>`;
    case 'fish':
      return `<g transform="scale(${odd ? -1 : 1} 1)"><path d="M22 0 L44 -22 L44 22Z" fill="#FF6B2C" ${line}/>
        <ellipse cx="-6" rx="36" ry="25" fill="#FF8A3D" ${line}/><path d="M6 -22 Q-2 0 6 22" fill="none" stroke="#fff" stroke-width="7"/>
        <circle cx="-24" cy="-6" r="7" fill="#fff"/>${eye(-25, -6, 4)}</g>`;
    case 'pizza':
      return `<path d="M-40 -28 L40 -28 L0 44Z" fill="#FFD166" ${line}/><path d="M-43 -30 Q0 -50 43 -30" fill="none" stroke="#C9702B" stroke-width="13" stroke-linecap="round"/>
        <g fill="#E63946"><circle cx="-16" cy="-12" r="8"/>${odd ? '' : '<circle cx="15" cy="-10" r="8"/>'}<circle cx="0" cy="14" r="8"/></g>`;
    case 'ghost':
      return `<path d="M-34 40 L-34 -8 Q-34 -44 0 -44 Q34 -44 34 -8 L34 40 L22 28 L11 40 L0 28 L-11 40 L-22 28Z" fill="#C9D6FF" ${line}/>
        ${eye(-13, -12, 7)}${eye(13, -12, 7)}<path d="${odd ? 'M-11 16 Q0 2 11 16' : 'M-11 6 Q0 20 11 6'}" fill="none" ${line}/>`;
    case 'mushroom':
      return `<path d="M-17 4 L-13 40 L13 40 L17 4Z" fill="#FFF1D6" ${line}/><path d="M-44 6 Q-42 -42 0 -42 Q42 -42 44 6Z" fill="#E63946" ${line}/>
        <g fill="#fff"><circle cx="-22" cy="-11" r="8"/>${odd ? '' : '<circle cx="0" cy="-25" r="8"/>'}<circle cx="22" cy="-11" r="8"/></g>${eye(-6, 20, 3)}${eye(6, 20, 3)}`;
    case 'robot':
      return `<path d="M0 -26 L${odd ? 14 : -14} -44" fill="none" ${line}/><circle cx="${odd ? 14 : -14}" cy="-44" r="6" fill="#FF3B2F"/>
        <rect x="-36" y="-26" width="72" height="62" rx="14" fill="#8FD3E8" ${line}/><rect x="-26" y="-14" width="52" height="24" rx="10" fill="#fff"/>
        ${eye(-12, -2, 6)}${eye(12, -2, 6)}<path d="M-14 23 L14 23" fill="none" ${line}/>`;
    case 'donut':
      return `<g fill-rule="evenodd"><path d="M0 -42 A42 42 0 1 0 0.1 -42Z M0 -14 A14 14 0 1 1 -0.1 -14Z" fill="#FF7BB5" ${line}/></g>
        <g stroke-width="6" stroke-linecap="round"><path d="M-26 -14 l6 -6" stroke="#fff"/><path d="M-6 -30 l8 2" stroke="#FFE600"/><path d="M-30 10 l2 8" stroke="#2F6BFF"/><path d="M-8 28 l8 -2" stroke="#fff"/><path d="M20 22 l5 -6" stroke="#FFE600"/></g>
        ${odd ? `<g fill="#fff"><circle cx="34" cy="-26" r="15"/><circle cx="42" cy="-8" r="11"/></g>` : `<path d="M22 -20 l7 5" stroke="#fff" stroke-width="6" stroke-linecap="round"/>`}`;
  }
}

/** One tile's artwork centred on 0,0 for a cell of the given size. */
function tile(spec: SearchSpec, odd: boolean, cw: number, ch: number): string {
  const value = odd ? spec.odd : spec.base;
  const s = Math.min(cw, ch);
  if (spec.kind === 'icon') {
    return `<g transform="scale(${(s / 100).toFixed(3)})">${icon(spec.base as IconName, odd)}</g>`;
  }
  if (spec.kind === 'color') {
    const w = cw * 0.86;
    const h = ch * 0.86;
    return `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="26" fill="${value}"/>`;
  }
  // Each number/letter sits in its own chip, so "76 76" can never be read
  // across the gap as a second "67".
  const w = cw * 0.9;
  const h = ch * 0.86;
  return `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="20" fill="#EEF0F6"/>${text(value, 0, 0, h * 0.86, '#15161A')}`;
}

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
/** 0→1 with a little overshoot. */
const backOut = (x: number) => {
  const p = clamp(x, 0, 1) - 1;
  return 1 + 2.7 * p * p * p + 1.7 * p * p;
};

/** The board, whole and still: a position has to be read, not chased. */
function board(spec: BoardSpec, revealed: number): string {
  const side = 780;
  const k = side / (spec.board.size * 100);
  const x = CARD.x + (CARD.w - side) / 2;
  const y = CARD.y + (CARD.h - side) / 2;
  const art = boardSvg(spec.board, revealed > 0 ? clamp(revealed * 3, 0.01, 1) : 0, text);
  return `<g transform="translate(${x} ${y}) scale(${k.toFixed(4)})">${art}</g>`;
}

function grid(spec: PopSpec, t: number, revealed: number): string {
  if (spec.kind === 'board') return board(spec, revealed);
  const pad = 22;
  const cw = (CARD.w - pad * 2) / spec.cols;
  const ch = (CARD.h - pad * 2) / spec.rows;
  let out = '';
  let oddTile = '';
  for (let r = 0; r < spec.rows; r++) {
    for (let c = 0; c < spec.cols; c++) {
      const cx = CARD.x + pad + cw * (c + 0.5);
      const cy = CARD.y + pad + ch * (r + 0.5);
      const odd = r === spec.oddRow && c === spec.oddCol;
      // A gentle wave through the tiles — the odd one moves exactly like
      // the rest, so motion never gives it away.
      const wave = Math.sin(t * 2 * Math.PI * 0.5 + (r + c) * 0.7);
      const tilt = spec.kind === 'icon' ? wave * 5 : 0;
      const lift = spec.kind === 'icon' ? wave * 4 : wave * 3;
      const art = tile(spec, odd, cw, ch);
      if (odd && revealed > 0) {
        // A colour tile is square-cornered: shrink it to sit inside the ring.
        const inner = spec.kind === 'color' ? `<g transform="scale(0.72)">${art}</g>` : art;
        const s = 1 + 0.45 * backOut(revealed * 2.5);
        const ring = Math.min(cw, ch) * 0.58;
        oddTile = `<g transform="translate(${cx} ${cy}) scale(${s.toFixed(3)})"><circle r="${ring}" fill="#FFFFFF"/>${inner}<circle r="${ring}" fill="none" stroke="${GOOD}" stroke-width="13"/></g>`;
      } else {
        out += `<g transform="translate(${cx.toFixed(1)} ${(cy + lift).toFixed(1)}) rotate(${tilt.toFixed(2)})">${art}</g>`;
      }
    }
  }
  const fade = 1 - 0.8 * clamp(revealed * 4, 0, 1);
  return `<g opacity="${fade.toFixed(2)}">${out}</g>${oddTile}`;
}

function headline(lines: readonly [string, string], inks: [string, string], scale: number): string {
  const size = fit(lines[0], 940, 190);
  const size2 = fit(lines[1], 940, 210);
  const a = text(lines[0], 540, HEAD_Y + 30, Math.min(size, 170), inks[0]);
  const b = text(lines[1], 540, HEAD_Y + 200, Math.min(size2, 190), inks[1]);
  return `<g transform="translate(540 ${HEAD_Y + 115}) scale(${scale.toFixed(3)}) translate(-540 ${-(HEAD_Y + 115)})">${a}${b}</g>`;
}

function countdown(spec: PopSpec, t: number): string {
  const total = solveSeconds(spec);
  const left = total - t;
  const n = Math.max(1, Math.ceil(left));
  const urgent = n <= 3;
  const since = 1 - (left - Math.floor(left === Math.ceil(left) ? left - 1 : left));
  const pop = 1 + 0.35 * Math.max(0, 1 - since * 4);
  const shake = urgent ? Math.sin(t * 40) * 6 * Math.max(0, 1 - since * 2) : 0;
  const w = 700;
  const x = 250;
  const color = urgent ? '#E3001B' : '#111111';
  return `<rect x="${x}" y="${TIMER_Y}" width="${w}" height="56" rx="28" fill="rgba(0,0,0,0.22)"/>
    <rect x="${x}" y="${TIMER_Y}" width="${Math.max(56, (w * left) / total).toFixed(1)}" height="56" rx="28" fill="${urgent ? '#E3001B' : '#FFFFFF'}" stroke="#111111" stroke-width="5"/>
    <g transform="translate(${160 + shake} ${TIMER_Y + 28}) scale(${pop.toFixed(3)})"><circle r="70" fill="#FFFFFF" stroke="${color}" stroke-width="9"/>${text(String(n), 0, 0, 96, color)}</g>`;
}

function shell(spec: PopSpec, body: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${POP.width}" height="${POP.height}" viewBox="0 0 ${POP.width} ${POP.height}">
<rect width="1080" height="1920" fill="${spec.palette.bg}"/>
<rect x="${CARD.x}" y="${CARD.y + 14}" width="${CARD.w}" height="${CARD.h}" rx="${CARD.r}" fill="rgba(0,0,0,0.28)"/>
<rect x="${CARD.x}" y="${CARD.y}" width="${CARD.w}" height="${CARD.h}" rx="${CARD.r}" fill="#FFFFFF"/>
${body}</svg>`;
}

/** The full frame at second `t` of the reel. */
export function popFrameSvg(spec: PopSpec, t: number): string {
  const { ink, accent } = spec.palette;
  const solve = solveSeconds(spec);
  if (t < solve) {
    // The headline lands with a bump, then breathes slightly.
    const scale = 1 + 0.08 * Math.max(0, 1 - t * 3) + 0.012 * Math.sin(t * 4);
    return shell(spec, headline(spec.headline, [ink, accent], scale) + grid(spec, t, 0) + countdown(spec, t));
  }
  const r = t - solve;
  const scale = 0.7 + 0.3 * backOut(r * 3);
  const pill = `<rect x="150" y="${TIMER_Y - 34}" width="780" height="118" rx="59" fill="#FFFFFF" stroke="#111111" stroke-width="7"/>${text('@QUICKIQ: NEW PUZZLE DAILY', 540, TIMER_Y + 25, 56, '#111111')}`;
  return shell(spec, headline(spec.kind === 'board' ? ['DID YOU', 'SEE IT?'] : ['HOW FAST', 'WERE YOU?'], [ink, accent], scale) + grid(spec, t, r) + pill);
}

/**
 * The cover: the opening picture without the clock. Set explicitly on
 * publish and also the still image when a reel cannot be built. Never
 * marks the answer.
 */
export function popCoverSvg(spec: PopSpec): string {
  return shell(spec, headline(spec.headline, [spec.palette.ink, spec.palette.accent], 1) + grid(spec, 0, 0));
}
