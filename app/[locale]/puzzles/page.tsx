import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getTranslations, unstable_setRequestLocale } from 'next-intl/server';
import { locales, type Locale } from '@/i18n';
import { LocaleSwitcher } from '@/components/landing/locale-switcher';
import { BOARD_GAMES, boardPuzzle } from '@/lib/boards';
import { boardSvg } from '@/lib/boards/svg';

type Props = { params: { locale: string } };

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: 'puzzles' });
  return {
    title: t('metaTitle'),
    description: t('sub'),
    alternates: {
      canonical: `/${locale}/puzzles`,
      languages: { ko: '/ko/puzzles', en: '/en/puzzles', 'x-default': '/ko/puzzles' },
    },
  };
}

/** SVG <text> is fine here — unlike the reel, a browser has fonts. */
const digit = (s: string, cx: number, cy: number, size: number, fill: string) =>
  `<text x="${cx}" y="${cy}" font-size="${size}" font-weight="800" font-family="sans-serif" text-anchor="middle" dominant-baseline="central" fill="${fill}">${s}</text>`;

export default async function PuzzlesPage({ params: { locale } }: Props) {
  if (!locales.includes(locale as Locale)) notFound();
  unstable_setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'puzzles' });

  return (
    <article className="mx-auto max-w-md px-5 pb-12 pt-10">
      <h1 className="whitespace-pre-line text-4xl font-extrabold leading-tight text-gray-900">
        {t('title')}
      </h1>
      <p className="mt-3 text-base leading-relaxed text-gray-600">{t('sub')}</p>

      <ul className="mt-8 grid grid-cols-2 gap-3">
        {BOARD_GAMES.map((game) => {
          const p = boardPuzzle(game, 3);
          return (
            <li key={game} className={game === 'sudoku' ? 'col-span-2' : ''}>
              <Link
                href={`/${locale}/puzzles/${game}`}
                data-testid={`puzzle-card-${game}`}
                className={`flex h-full overflow-hidden rounded-2xl border border-gray-200 bg-white transition hover:border-gray-300 hover:shadow-md ${
                  game === 'sudoku' ? 'items-center' : 'flex-col'
                }`}
              >
                <svg
                  aria-hidden
                  viewBox={`0 0 ${p.size * 100} ${p.size * 100}`}
                  className={game === 'sudoku' ? 'm-2 h-28 w-28 flex-shrink-0' : 'w-full'}
                  dangerouslySetInnerHTML={{ __html: boardSvg(p, 0, digit) }}
                />
                <span className="block p-3">
                  <span className="block text-lg font-bold text-gray-900">
                    {t(`games.${game}.name`)}
                  </span>
                  <span className="mt-0.5 block text-sm text-gray-600">
                    {t(`games.${game}.tagline`)}
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>

      <section className="mt-8">
        <h2 className="text-lg font-bold text-gray-900">{t('aboutTitle')}</h2>
        <p className="mt-2 text-base leading-relaxed text-gray-600">{t('about')}</p>
      </section>

      <div className="mt-8 text-center">
        <Link
          href={`/${locale}`}
          className="text-sm font-medium text-brand-600 underline-offset-2 hover:underline"
        >
          {t('back')}
        </Link>
      </div>
      <LocaleSwitcher />
    </article>
  );
}
