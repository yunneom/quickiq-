import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getTranslations, unstable_setRequestLocale } from 'next-intl/server';
import { locales, type Locale } from '@/i18n';
import { LocaleSwitcher } from '@/components/landing/locale-switcher';
import { BoardPlayer } from '@/components/puzzles/board-player';
import { SudokuPlayer } from '@/components/puzzles/sudoku-player';
import { BOARD_GAMES, type BoardGame } from '@/lib/boards';

type Props = { params: { locale: string; game: string } };

const isGame = (g: string): g is BoardGame => (BOARD_GAMES as readonly string[]).includes(g);

export const dynamicParams = false;

export function generateStaticParams() {
  return locales.flatMap((locale) => BOARD_GAMES.map((game) => ({ locale, game })));
}

export async function generateMetadata({ params: { locale, game } }: Props): Promise<Metadata> {
  if (!isGame(game)) notFound();
  const t = await getTranslations({ locale, namespace: 'puzzles' });
  return {
    title: `${t(`games.${game}.name`)}: ${t(`games.${game}.tagline`)} | QuickIQ`,
    description: `${t(`games.${game}.goal`)} ${t(`games.${game}.rule2`)}`,
    alternates: {
      canonical: `/${locale}/puzzles/${game}`,
      languages: {
        ko: `/ko/puzzles/${game}`,
        en: `/en/puzzles/${game}`,
        'x-default': `/ko/puzzles/${game}`,
      },
    },
  };
}

export default async function PuzzlePage({ params: { locale, game } }: Props) {
  if (!locales.includes(locale as Locale) || !isGame(game)) notFound();
  unstable_setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'puzzles' });

  return (
    <article className="mx-auto max-w-md px-5 pb-12 pt-6">
      <Link
        href={`/${locale}/puzzles`}
        className="text-sm font-medium text-brand-600 underline-offset-2 hover:underline"
      >
        {t('allPuzzles')}
      </Link>
      <h1 className="mb-3 mt-2 text-3xl font-extrabold text-gray-900">
        {t(`games.${game}.name`)}
      </h1>

      {game === 'sudoku' ? (
        <SudokuPlayer locale={locale} />
      ) : (
        <BoardPlayer game={game} locale={locale} />
      )}

      <section className="mt-8">
        <h2 className="text-lg font-bold text-gray-900">{t('rulesTitle')}</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-base leading-relaxed text-gray-600">
          <li>{t(`games.${game}.rule1`)}</li>
          <li>{t(`games.${game}.rule2`)}</li>
          <li>{t(`games.${game}.rule3`)}</li>
        </ul>
      </section>

      <nav className="mt-8 flex flex-wrap gap-2" aria-label={t('hubLink')}>
        {BOARD_GAMES.filter((g) => g !== game).map((g) => (
          <Link
            key={g}
            href={`/${locale}/puzzles/${g}`}
            className="rounded-full border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700"
          >
            {t(`games.${g}.name`)}
          </Link>
        ))}
      </nav>
      <LocaleSwitcher />
    </article>
  );
}
