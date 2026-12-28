import Link from 'next/link';
import { articlesForTest } from '@/lib/articles/articles';

/**
 * Editorial reading linked from each test landing / type page, so the
 * site reads as "tests + explanation" rather than action-only screens.
 */
export function RelatedArticles({
  slug,
  locale,
}: {
  slug: string;
  locale: 'ko' | 'en';
}) {
  const articles = articlesForTest(slug);
  if (articles.length === 0) return null;
  return (
    <section className="mt-10" aria-labelledby={`related-articles-${slug}`}>
      <h2
        id={`related-articles-${slug}`}
        className="text-sm font-semibold text-gray-900"
      >
        {locale === 'ko' ? '함께 읽으면 좋은 해설' : 'Further reading'}
      </h2>
      <div className="mt-3 space-y-2">
        {articles.map((a) => (
          <Link
            key={a.slug}
            href={`/${locale}/articles/${a.slug}`}
            className="block rounded-2xl border border-gray-200 bg-white px-4 py-3 hover:border-gray-300"
          >
            <span className="block text-sm font-bold text-gray-900">
              {a[locale].title}
            </span>
            <span className="mt-1 block text-xs leading-relaxed text-gray-500">
              {a[locale].description}
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
