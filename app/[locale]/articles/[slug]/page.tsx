import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { unstable_setRequestLocale } from 'next-intl/server';
import { locales, type Locale } from '@/i18n';
import { ARTICLES, getArticle } from '@/lib/articles/articles';
import { getTestEntry } from '@/lib/tests/catalog';
import { getSiteUrl } from '@/lib/site-url';
import { LocaleSwitcher } from '@/components/landing/locale-switcher';
import { ResultAd } from '@/components/ads/result-ad';

interface PageParams {
  params: { locale: string; slug: string };
}

export function generateStaticParams() {
  return locales.flatMap((locale) =>
    ARTICLES.map((a) => ({ locale, slug: a.slug })),
  );
}

export async function generateMetadata({
  params: { locale, slug },
}: PageParams): Promise<Metadata> {
  const article = getArticle(slug);
  if (!article || !locales.includes(locale as Locale)) return {};
  const loc = (locale === 'en' ? 'en' : 'ko') as 'ko' | 'en';
  return {
    title: `${article[loc].title} | QuickIQ`,
    description: article[loc].description,
    alternates: {
      canonical: `/${loc}/articles/${slug}`,
      languages: {
        ko: `/ko/articles/${slug}`,
        en: `/en/articles/${slug}`,
        'x-default': `/ko/articles/${slug}`,
      },
    },
  };
}

export default function ArticlePage({
  params: { locale, slug },
}: PageParams) {
  if (!locales.includes(locale as Locale)) notFound();
  unstable_setRequestLocale(locale);
  const loc = (locale === 'en' ? 'en' : 'ko') as 'ko' | 'en';
  const article = getArticle(slug);
  if (!article) notFound();
  const copy = article[loc];
  const test = getTestEntry(article.relatedTest as never);
  const others = ARTICLES.filter((a) => a.slug !== slug).slice(0, 3);
  const base = getSiteUrl();

  const articleLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: copy.title,
    description: copy.description,
    inLanguage: loc,
    url: `${base}/${loc}/articles/${slug}`,
    publisher: { '@type': 'Organization', name: 'QuickIQ' },
  };

  return (
    <article className="mx-auto max-w-md px-5 pb-12 pt-10">
      <script
        type="application/ld+json"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleLd) }}
      />
      <nav aria-label="breadcrumb" className="text-[11px] text-gray-500">
        <Link href={`/${loc}`} className="hover:underline">
          {loc === 'ko' ? '전체 테스트' : 'All tests'}
        </Link>
        <span className="mx-1.5 text-gray-300">/</span>
        <Link href={`/${loc}/articles`} className="hover:underline">
          {loc === 'ko' ? '읽을거리' : 'Reading'}
        </Link>
      </nav>

      <h1 className="mt-3 text-3xl font-extrabold leading-tight text-gray-900">
        {copy.title}
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-gray-600">
        {copy.description}
      </p>

      {copy.sections.map((sec) => (
        <section key={sec.heading} className="mt-8">
          <h2 className="text-lg font-bold text-gray-900">{sec.heading}</h2>
          <p className="mt-2 text-sm leading-7 text-gray-700">{sec.body}</p>
        </section>
      ))}

      <section className="mt-10 rounded-2xl border border-gray-200 bg-gray-50 p-5 text-center">
        <p className="text-base font-bold text-gray-900">
          {loc === 'ko'
            ? '관련 테스트로 직접 확인해 보세요'
            : 'Try the related test'}
        </p>
        <p className="mt-1 text-xs text-gray-500">
          {test.title[loc]} · {test.questions}
          {loc === 'ko' ? '문항' : ' questions'} · {test.minutes}
          {loc === 'ko' ? '분 · 무료' : ' min · Free'}
        </p>
        <Link
          href={`/${loc}/${test.slug}`}
          className="mt-3 inline-block text-sm font-semibold text-brand-600 underline-offset-2 hover:underline"
        >
          {test.title[loc]} →
        </Link>
      </section>

      <section className="mt-8">
        <h2 className="text-sm font-semibold text-gray-900">
          {loc === 'ko' ? '다른 읽을거리' : 'More reading'}
        </h2>
        <div className="mt-3 space-y-2">
          {others.map((a) => (
            <Link
              key={a.slug}
              href={`/${loc}/articles/${a.slug}`}
              className="block rounded-2xl border border-gray-200 bg-white px-4 py-3 text-sm font-bold text-gray-900 hover:border-gray-300"
            >
              {a[loc].title}
            </Link>
          ))}
        </div>
      </section>

      <p className="mt-8 text-center text-[11px] text-gray-400">
        {loc === 'ko'
          ? '⚠ 이 글은 자기 이해를 돕는 해설이며, 전문 심리검사나 진단을 대신하지 않습니다.'
          : '⚠ This guide supports self-reflection and does not replace professional assessment or diagnosis.'}
      </p>
      <ResultAd />
      <LocaleSwitcher />
    </article>
  );
}
