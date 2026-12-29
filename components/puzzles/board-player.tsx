'use client';

import { useEffect, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { boardPuzzle, cellName, moveName, type BoardGame, type BoardPuzzle } from '@/lib/boards';
import { boardSvg } from '@/lib/boards/svg';
import { TestCta } from './test-cta';

type Status = 'playing' | 'wrong' | 'solved' | 'shown';

/** One-move puzzles: chess, omok, othello, go. Runs entirely in the browser. */
export function BoardPlayer({
  game,
  locale,
}: {
  game: Exclude<BoardGame, 'sudoku'>;
  locale: string;
}) {
  const t = useTranslations('puzzles');
  // The first puzzle depends on today's date, so it is chosen after mount.
  const [ordinal, setOrdinal] = useState<number | null>(null);
  const [status, setStatus] = useState<Status>('playing');
  const [picked, setPicked] = useState<number | null>(null);
  const [solved, setSolved] = useState(0);

  useEffect(() => setOrdinal(Math.floor(Date.now() / 86_400_000)), []);

  const puzzle = useMemo(
    () => (ordinal === null ? null : boardPuzzle(game, ordinal)),
    [game, ordinal],
  );
  if (!puzzle || ordinal === null) {
    return (
      <div className="grid aspect-square w-full place-items-center rounded-2xl bg-gray-100 text-sm text-gray-500">
        {t('loading')}
      </div>
    );
  }

  const done = status === 'solved' || status === 'shown';

  const tap = (i: number) => {
    if (done) return;
    if (game === 'chess') {
      if (puzzle.cells[i].startsWith('w')) {
        setPicked(i);
        setStatus('playing');
        return;
      }
      if (picked === null) return;
    } else if (puzzle.cells[i]) {
      return;
    }
    const right = i === puzzle.answer && (game !== 'chess' || picked === puzzle.from);
    setPicked(null);
    setStatus(right ? 'solved' : 'wrong');
    if (right) setSolved((n) => n + 1);
  };

  const next = () => {
    setOrdinal(ordinal + 1);
    setStatus('playing');
    setPicked(null);
  };

  const message = {
    playing: picked === null ? t(`games.${game}.goal`) : t('pickTarget'),
    wrong: t('wrong'),
    solved: t('solved'),
    shown: t('shown', { move: moveName(puzzle) }),
  }[status];

  return (
    <div>
      <p
        aria-live="polite"
        data-testid="puzzle-status"
        data-status={status}
        className={`mb-3 min-h-6 text-base font-bold ${
          status === 'solved' ? 'text-green-700' : status === 'wrong' ? 'text-red-600' : 'text-gray-900'
        }`}
      >
        {message}
      </p>

      <div className="relative aspect-square w-full overflow-hidden rounded-xl shadow-md">
        <svg
          aria-hidden
          viewBox={`0 0 ${puzzle.size * 100} ${puzzle.size * 100}`}
          className="absolute inset-0 h-full w-full"
          // Markup from our own renderer; nothing user-supplied reaches it.
          dangerouslySetInnerHTML={{ __html: boardSvg(puzzle, done ? 1 : 0) }}
        />
        <div
          className="absolute inset-0 grid"
          style={{ gridTemplateColumns: `repeat(${puzzle.size}, 1fr)` }}
        >
          {puzzle.cells.map((_, i) => (
            <button
              key={i}
              type="button"
              disabled={done}
              data-cell={i}
              onClick={() => tap(i)}
              aria-label={label(puzzle, i, t)}
              aria-pressed={picked === i}
              className={`aspect-square focus-visible:outline focus-visible:outline-4 focus-visible:outline-brand-500 ${
                picked === i ? 'bg-yellow-300/50 ring-4 ring-inset ring-yellow-400' : ''
              }`}
            />
          ))}
        </div>
      </div>

      <div className="mt-4 flex items-center gap-3">
        {done ? (
          <button
            type="button"
            onClick={next}
            className="h-12 flex-1 rounded-xl bg-brand-600 text-base font-bold text-white hover:bg-brand-700"
          >
            {t('next')}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              setPicked(null);
              setStatus('shown');
            }}
            className="h-12 flex-1 rounded-xl border border-gray-300 bg-white text-base font-semibold text-gray-700"
          >
            {t('showAnswer')}
          </button>
        )}
        <span className="text-sm font-medium text-gray-600">{t('solvedCount', { n: solved })}</span>
      </div>

      {done && <TestCta locale={locale} />}
    </div>
  );
}

function label(p: BoardPuzzle, i: number, t: ReturnType<typeof useTranslations>): string {
  const cell = t('cell', { cell: cellName(p.size, i, p.game === 'go' ? 'ABCDEFGHJ' : undefined) });
  const v = p.cells[i];
  if (!v) return cell;
  return `${cell}, ${t(`piece.${v[0]}`)} ${t(`piece.${v[1] ?? 'stone'}`)}`;
}
