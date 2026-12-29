'use client';

import { useEffect, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { cellName } from '@/lib/boards';
import { BOX, peers, sudokuPuzzle, type SudokuSize } from '@/lib/boards/sudoku';
import { TestCta } from './test-cta';

const SIZES = [6, 9] as const satisfies readonly SudokuSize[];

export function SudokuPlayer({ locale }: { locale: string }) {
  const t = useTranslations('puzzles');
  const [size, setSize] = useState<(typeof SIZES)[number]>(6);
  // The first puzzle depends on today's date, so it is chosen after mount.
  const [ordinal, setOrdinal] = useState<number | null>(null);
  const [entries, setEntries] = useState<Record<number, number>>({});
  const [selected, setSelected] = useState<number | null>(null);
  const [solvedCount, setSolvedCount] = useState(0);

  useEffect(() => setOrdinal(Math.floor(Date.now() / 86_400_000)), []);

  const puzzle = useMemo(
    () => (ordinal === null ? null : sudokuPuzzle(ordinal, size)),
    [ordinal, size],
  );
  if (!puzzle || ordinal === null) {
    return (
      <div className="grid aspect-square w-full place-items-center rounded-2xl bg-gray-100 text-sm text-gray-500">
        {t('loading')}
      </div>
    );
  }

  const values = puzzle.givens.map((n, i) => n || entries[i] || 0);
  const done = values.every((n, i) => n === puzzle.solution[i]);
  const clashes = new Set(
    values.flatMap((n, i) => (n && peers(size, i).some((j) => values[j] === n) ? [i] : [])),
  );
  const [boxRows, boxCols] = BOX[size];

  const reset = () => {
    setEntries({});
    setSelected(null);
  };
  const put = (n: number, cell = selected) => {
    if (cell === null || puzzle.givens[cell] || done) return;
    const nextEntries = { ...entries, [cell]: n };
    setEntries(nextEntries);
    if (puzzle.solution.every((s, i) => (puzzle.givens[i] || nextEntries[i]) === s)) {
      setSolvedCount((c) => c + 1);
      setSelected(null);
    }
  };
  /** Fill the chosen cell, or the first one still missing or wrong. */
  const hint = () => {
    const open = (i: number) => !puzzle.givens[i] && values[i] !== puzzle.solution[i];
    const cell = selected !== null && open(selected) ? selected : values.findIndex((_, i) => open(i));
    if (cell >= 0) put(puzzle.solution[cell], cell);
  };

  return (
    <div
      onKeyDown={(e) => {
        const n = Number(e.key);
        if (n >= 1 && n <= size) put(n);
        else if (e.key === 'Backspace' || e.key === 'Delete') put(0);
      }}
    >
      <div className="mb-3 flex items-center gap-2" role="group" aria-label={t('sizeLabel')}>
        {SIZES.map((s) => (
          <button
            key={s}
            type="button"
            aria-pressed={size === s}
            onClick={() => {
              setSize(s);
              reset();
            }}
            className={`h-11 rounded-full px-5 text-sm font-bold ${
              size === s ? 'bg-gray-900 text-white' : 'border border-gray-300 bg-white text-gray-700'
            }`}
          >
            {s}×{s}
          </button>
        ))}
        <span className="ml-auto text-sm font-medium text-gray-600">
          {t('solvedCount', { n: solvedCount })}
        </span>
      </div>

      <p
        aria-live="polite"
        data-testid="puzzle-status"
        data-status={done ? 'solved' : 'playing'}
        className={`mb-3 min-h-6 text-base font-bold ${
          done ? 'text-green-700' : clashes.size ? 'text-red-600' : 'text-gray-900'
        }`}
      >
        {done ? t('sudokuSolved') : clashes.size ? t('conflict') : t('games.sudoku.goal')}
      </p>

      <div
        className="grid overflow-hidden rounded-xl border-[3px] border-gray-900 bg-white shadow-md"
        style={{ gridTemplateColumns: `repeat(${size}, 1fr)` }}
      >
        {values.map((n, i) => {
          const r = Math.floor(i / size);
          const c = i % size;
          const given = puzzle.givens[i] > 0;
          return (
            <button
              key={`${size}-${i}`}
              type="button"
              data-cell={i}
              aria-label={`${t('cell', { cell: cellName(size, i) })}, ${n || t('blank')}`}
              aria-pressed={selected === i}
              onClick={() => setSelected(i)}
              className={[
                'grid aspect-square place-items-center border-gray-300 tabular-nums',
                size === 9 ? 'text-xl' : 'text-3xl',
                c < size - 1 ? ((c + 1) % boxCols === 0 ? 'border-r-[3px] !border-r-gray-900' : 'border-r') : '',
                r < size - 1 ? ((r + 1) % boxRows === 0 ? 'border-b-[3px] !border-b-gray-900' : 'border-b') : '',
                selected === i ? 'bg-yellow-200' : given ? 'bg-gray-100' : 'bg-white',
                clashes.has(i) ? 'text-red-600' : given ? 'text-gray-900' : 'text-brand-600',
                'font-bold',
              ].join(' ')}
            >
              {n || ''}
            </button>
          );
        })}
      </div>

      {done ? (
        <>
          <button
            type="button"
            onClick={() => {
              setOrdinal(ordinal + 1);
              reset();
            }}
            className="mt-4 h-12 w-full rounded-xl bg-brand-600 text-base font-bold text-white hover:bg-brand-700"
          >
            {t('next')}
          </button>
          <TestCta locale={locale} />
        </>
      ) : (
        <>
          <div
            className="mt-4 grid gap-1.5"
            style={{ gridTemplateColumns: `repeat(${size}, 1fr)` }}
          >
            {Array.from({ length: size }, (_, k) => k + 1).map((n) => (
              <button
                key={n}
                type="button"
                data-digit={n}
                onClick={() => put(n)}
                className="h-12 rounded-lg bg-gray-900 text-xl font-bold text-white active:bg-gray-700"
              >
                {n}
              </button>
            ))}
          </div>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => put(0)}
              className="h-12 rounded-xl border border-gray-300 bg-white text-base font-semibold text-gray-700"
            >
              {t('erase')}
            </button>
            <button
              type="button"
              data-testid="sudoku-hint"
              onClick={hint}
              className="h-12 rounded-xl border border-gray-300 bg-white text-base font-semibold text-gray-700"
            >
              {t('hint')}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
