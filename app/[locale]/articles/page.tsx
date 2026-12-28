import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { unstable_setRequestLocale } from 'next-intl/server';
import { locales, type Locale } from '@/i18n';
import { ARTICLES } from '@/lib/articles/articles';
import { LocaleSwitcher } from '@/components/landing/locale-switcher';

const COPY = {
  ko: {
    title: '읽을거리 — 성격·애착·관계 해설',
    sub: '테스트 결과를 더 깊이 이해할 수 있도록, 성격 유형과 애착 방식, 사랑의 언어, 인지 능력에 대한 해설 글을 모았습니다. 각 글은 관련 테스트와 함께 읽으면 좋습니다.',
    back: '← 전체 테스트로',
  },
  en: {
    title: 'Reading — personality, attachment & relationships',
    sub: 'Guides to personality types, attachment styles, love languages and cognitive scores, written to help you read your test results with more context.',
    back: '← All tests',
  },
} as const;

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params: { locale },
}: {
  params: { locale: string };
}): Promise<Metadata> {
  const loc = (locale === 'en' ? 'en' : 'ko') as 'ko' | 'en';
  return {
    title: `${COPY[loc].title} | QuickIQ`,
    description: COPY[loc].sub,
    alternates: {
      canonical: `/${loc}/articles`,
      languages: {
        ko: '/ko/articles',
        en: '/en/articles',
        'x-default': '/ko/articles',
      },
    },
  };
}

export default function ArticlesPage({
  params: { locale },
}: {
  params: { locale: string };
}) {
  if (!locales.includes(locale as Locale)) notFound();
  unstable_setRequestLocale(locale);
  const loc = (locale === 'en' ? 'en' : 'ko') as 'ko' | 'en';
  const c = COPY[loc];

  return (
    <article className="mx-auto max-w-md px-5 pb-12 pt-10">
      <h1 className="text-3xl font-extrabold leading-tight text-gray-900">
        {c.title}
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-gray-600">{c.sub}</p>

      <ul className="mt-8 space-y-3">
        {ARTICLES.map((a) => (
          <li key={a.slug}>
            <Link
              href={`/${loc}/articles/${a.slug}`}
              className="block rounded-2xl border border-gray-200 bg-white p-4 transition hover:border-gray-300 hover:shadow-md"
            >
              <p className="text-base font-bold text-gray-900">
                {a[loc].title}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-gray-600">
                {a[loc].description}
              </p>
            </Link>
          </li>
        ))}
      </ul>

      <div className="mt-8 text-center">
        <Link
          href={`/${loc}`}
          className="text-sm font-medium text-brand-600 underline-offset-2 hover:underline"
        >
          {c.back}
        </Link>
      </div>
      <LocaleSwitcher />
    </article>
  );
}
