import Link from 'next/link';
import { getSiteUrl } from '@/lib/site-url';
import { Button } from '@/components/ui/button';
import type { PersonalityProfile } from '@/lib/personality/types';
import type { TestCatalogEntry } from '@/lib/tests/catalog';
import { ResultAd } from '@/components/ads/result-ad';
import { RelatedArticles } from '@/components/articles/related-articles';

interface Props {
  locale: 'ko' | 'en';
  slug: string;
  entry: TestCatalogEntry;
  profile: PersonalityProfile;
  /** All profiles in this test (for the "other types" cross-link grid). */
  siblings: PersonalityProfile[];
  /** Other tests to cross-promote (exploration loop). */
  crossTests: TestCatalogEntry[];
}

const COPY = {
  ko: {
    strengths: '강점',
    weaknesses: '주의할 점',
    compatibility: '궁합',
    ctaTitle: '내 유형도 확인해볼까요?',
    ctaBody: (q: number, m: number) => `${q}문항 · ${m}분 · 무료`,
    cta: '테스트 시작하기',
    otherTypes: '다른 유형 둘러보기',
    otherTests: '다른 테스트도 해보기',
    disclaimer: '재미용 콘텐츠 · 과학적 진단이 아닙니다.',
    backToTest: '← 테스트 소개로',
  },
  en: {
    strengths: 'Strengths',
    weaknesses: 'Watch out for',
    compatibility: 'Compatibility',
    ctaTitle: 'Curious about your own type?',
    ctaBody: (q: number, m: number) => `${q} questions · ${m} min · Free`,
    cta: 'Take the test',
    otherTypes: 'Browse other types',
    otherTests: 'Try another test',
    disclaimer: 'For entertainment · Not a scientific assessment.',
    backToTest: '← Test overview',
  },
} as const;

/**
 * Programmatic, indexable per-type landing page — the growth engine the
 * benchmark (16personalities, quiz.thicket.sh) is built on. Each result
 * type gets its own SEO content + share target + CTA back into the test,
 * with cross-links to sibling types and other tests so the sitemap and
 * the on-site exploration loop both compound.
 */
export function TypeDetail({
  locale,
  slug,
  entry,
  profile,
  siblings,
  crossTests,
}: Props) {
  const c = COPY[locale];
  const nameById = new Map(siblings.map((s) => [s.id, s.name]));

  const compatEntries = profile.compatibility
    ? Object.entries(profile.compatibility).map(([id, note]) => ({
        name: nameById.get(id) ?? id,
        note,
      }))
    : [];

  // Article + BreadcrumbList JSON-LD — same schema family the benchmark
  // sites use on every type page to earn rich results for
  // "<type> strengths and weaknesses" plus the SERP breadcrumb display.
  const base = getSiteUrl();
  const articleLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: `${profile.name} — ${entry.title[locale]}`,
    description: profile.tagline,
    inLanguage: locale,
    about: entry.title[locale],
    url: `${base}/${locale}/${slug}/types/${profile.id}`,
    publisher: { '@type': 'Organization', name: 'QuickIQ' },
  };
  const breadcrumbLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: locale === 'ko' ? '전체 테스트' : 'All tests',
        item: `${base}/${locale}`,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: entry.title[locale],
        item: `${base}/${locale}/${slug}`,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: profile.name,
        item: `${base}/${locale}/${slug}/types/${profile.id}`,
      },
    ],
  };

  return (
    <article className="mx-auto max-w-md px-5 pb-12 pt-10">
      <script
        type="application/ld+json"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleLd) }}
      />
      <script
        type="application/ld+json"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />

      <nav aria-label="breadcrumb" className="text-[11px] text-gray-500">
        <Link href={`/${locale}`} className="hover:underline">
          {locale === 'ko' ? '전체 테스트' : 'All tests'}
        </Link>
        <span className="mx-1.5 text-gray-300">/</span>
        <Link href={`/${locale}/${slug}`} className="hover:underline">
          {entry.title[locale]}
        </Link>
      </nav>
      <Link
        href={`/${locale}/${slug}`}
        className={`mt-2 inline-block text-xs font-semibold uppercase tracking-widest ${entry.accentText}`}
      >
        {entry.eyebrow}
      </Link>

      {/* Hero */}
      <div
        className={`mt-4 overflow-hidden rounded-3xl bg-gradient-to-br px-6 py-8 text-white shadow-lg`}
        style={{
          backgroundImage: `linear-gradient(135deg, ${entry.gradient.from}, ${entry.gradient.to})`,
        }}
      >
        <h1 className="text-3xl font-extrabold tracking-tight">{profile.name}</h1>
        <p className="mt-2 text-sm leading-relaxed opacity-95">{profile.tagline}</p>
      </div>

      {/* Description */}
      <section className="mt-6 rounded-2xl border border-gray-200 bg-white p-5">
        <p className="text-sm leading-relaxed text-gray-700">{profile.description}</p>
      </section>

      {/* Strengths / Weaknesses */}
      <section className="mt-6 grid grid-cols-2 gap-3">
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-emerald-700">
            {c.strengths}
          </p>
          <ul className="mt-2 space-y-1 text-sm text-emerald-900">
            {profile.strengths.map((s) => (
              <li key={s}>· {s}</li>
            ))}
          </ul>
        </div>
        <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-amber-700">
            {c.weaknesses}
          </p>
          <ul className="mt-2 space-y-1 text-sm text-amber-900">
            {profile.weaknesses.map((w) => (
              <li key={w}>· {w}</li>
            ))}
          </ul>
        </div>
      </section>

      {/* Compatibility */}
      {compatEntries.length > 0 && (
        <section className="mt-6">
          <h2 className="text-base font-semibold text-gray-900">{c.compatibility}</h2>
          <div className="mt-3 space-y-2">
            {compatEntries.map((e) => (
              <div
                key={e.name}
                className="flex items-start gap-3 rounded-2xl border border-gray-200 bg-white px-4 py-3"
              >
                <span className="whitespace-nowrap text-sm font-bold text-gray-900">
                  {e.name}
                </span>
                <span className="text-xs leading-relaxed text-gray-600">{e.note}</span>
              </div>
            ))}
          </div>
        </section>
      )}


      {/* Deep-dive explanation built from this profile's own traits, so
          each type page carries substantive, type-specific reading —
          strengths in daily life, relationship patterns, watch-outs
          and questions people ask about this type. */}
      <section className="mt-6 rounded-2xl border border-gray-200 bg-white p-5">
        <h2 className="text-base font-semibold text-gray-900">
          {locale === 'ko'
            ? `${profile.name}, 일상에서는 이렇게 나타나요`
            : `${profile.name} in everyday life`}
        </h2>
        <p className="mt-2 text-sm leading-7 text-gray-700">
          {locale === 'ko'
            ? `${profile.tagline} 이 한 줄이 ${profile.name} 유형의 중심 경향입니다. 다만 유형은 고정된 성격표가 아니라, 비슷한 상황에서 반복해서 나타나는 반응 패턴을 요약한 이름에 가깝습니다. 그래서 같은 ${profile.name}라도 일할 때와 연애할 때, 편한 사람 앞과 낯선 사람 앞에서의 모습은 얼마든지 다를 수 있습니다. 아래 강점과 주의점을 읽을 때는 "전부 내 얘기인가"보다 "어떤 장면에서 내 모습과 닮았는가"를 기준으로 삼는 편이 정확합니다.`
            : `${profile.tagline} That line sums up the central tendency of the ${profile.name} type. A type is not a fixed label but a name for response patterns that repeat in similar situations, so the same person can look different at work, in love, and among strangers.`}
        </p>
        <h3 className="mt-5 text-sm font-semibold text-gray-900">
          {locale === 'ko' ? '강점이 드러나는 장면' : 'Where the strengths show'}
        </h3>
        {profile.strengths.map((s) => (
          <p key={s} className="mt-2 text-sm leading-7 text-gray-700">
            {locale === 'ko'
              ? `· ${s} — 이 특성은 ${profile.name} 유형이 주변에서 신뢰를 얻는 대표적인 방식입니다. 다만 강점은 상황에 따라 과하게 쓰이면 부담이 될 수도 있으니, 상대가 지금 필요로 하는 것이 이 강점인지 한 번 확인하는 습관이 도움이 됩니다.`
              : `· ${s} — a hallmark way this type earns trust. Even a strength can become a burden when overused, so checking what the other person actually needs helps.`}
          </p>
        ))}
        <h3 className="mt-5 text-sm font-semibold text-gray-900">
          {locale === 'ko' ? '관계에서의 패턴' : 'Patterns in relationships'}
        </h3>
        <p className="mt-2 text-sm leading-7 text-gray-700">
          {locale === 'ko'
            ? compatEntries.length > 0
              ? `관계에서는 상대 유형과의 조합에 따라 ${profile.name}의 모습이 크게 달라집니다. 위 궁합 목록에서 편안하게 맞는 유형과 부딪히기 쉬운 유형을 함께 확인해 보세요. 궁합이 낮게 나온 조합이라고 해서 관계가 불가능한 것은 아닙니다. 서로의 반응 방식을 미리 알고 있으면, 같은 갈등도 "성격이 안 맞아서"가 아니라 "지금 서로 다른 방식으로 반응하고 있어서"로 읽을 수 있고, 그 해석의 차이가 대화의 출발점을 바꿉니다.`
              : `관계에서는 ${profile.name}의 중심 경향이 그대로 드러나는 경우가 많습니다. 상대가 내 반응을 어떻게 받아들이는지, 나는 상대의 반응을 어떻게 해석하는지를 함께 살펴보면 반복되는 갈등의 구조가 보이기 시작합니다. 유형 이름으로 상대를 단정하기보다, 구체적인 장면을 놓고 서로의 해석을 맞춰보는 대화가 관계를 바꾸는 지름길입니다.`
            : `In relationships, how this type pairs with a partner's type matters as much as the type itself. A low-compatibility pairing is not a verdict — knowing each other's response patterns turns "we just don't match" into a conversation you can actually have.`}
        </p>
        <h3 className="mt-5 text-sm font-semibold text-gray-900">
          {locale === 'ko' ? '주의하면 좋은 지점' : 'Points to watch'}
        </h3>
        {profile.weaknesses.map((w) => (
          <p key={w} className="mt-2 text-sm leading-7 text-gray-700">
            {locale === 'ko'
              ? `· ${w} — 약점이라기보다 강점의 그림자에 가까운 경우가 많습니다. 이 지점을 없애려 하기보다, 어떤 상황에서 강하게 나타나는지 알아차리는 것만으로도 관계와 일에서 마찰을 크게 줄일 수 있습니다.`
              : `· ${w} — often the shadow side of a strength rather than a flaw. Noticing when it shows up strongly already reduces friction at work and in relationships.`}
          </p>
        ))}
        <h3 className="mt-5 text-sm font-semibold text-gray-900">
          {locale === 'ko'
            ? `${profile.name}에 대해 자주 묻는 질문`
            : `Common questions about ${profile.name}`}
        </h3>
        <dl className="mt-2 space-y-3">
          <div>
            <dt className="text-sm font-semibold text-gray-900">
              {locale === 'ko'
                ? '이 유형은 평생 그대로인가요?'
                : 'Does this type stay the same for life?'}
            </dt>
            <dd className="mt-1 text-sm leading-7 text-gray-700">
              {locale === 'ko'
                ? '아니요. 응답 경향은 인생 단계와 최근 경험에 따라 달라질 수 있습니다. 몇 달 간격으로 다시 응시해 변화의 방향을 보는 것도 자기 이해의 좋은 방법입니다.'
                : 'No. Response tendencies shift with life stage and recent experience; retaking the test months later is a good way to see the direction of change.'}
            </dd>
          </div>
          <div>
            <dt className="text-sm font-semibold text-gray-900">
              {locale === 'ko'
                ? '결과가 내 모습과 다르게 느껴져요.'
                : 'The result does not feel like me.'}
            </dt>
            <dd className="mt-1 text-sm leading-7 text-gray-700">
              {locale === 'ko'
                ? '짧은 자기보고식 문항이라 그날의 컨디션과 해석에 따라 결과가 흔들릴 수 있습니다. 다른 유형 페이지도 함께 읽어보며 가장 닮은 설명을 찾는 편이, 하나의 이름에 자신을 맞추는 것보다 정확합니다. 이 해설은 전문 심리검사나 진단을 대신하지 않습니다.'
                : 'Short self-report quizzes wobble with mood and interpretation. Reading neighbouring type pages and finding the closest description beats forcing yourself into one label. This is not a professional assessment or diagnosis.'}
            </dd>
          </div>
        </dl>
      </section>

      {/* CTA back into the test */}
      <section className="mt-8 rounded-2xl border border-gray-200 bg-gray-50 p-5 text-center">
        <p className="text-base font-bold text-gray-900">{c.ctaTitle}</p>
        <p className="mt-1 text-xs text-gray-500">
          {c.ctaBody(entry.questions, entry.minutes)}
        </p>
        <Link href={`/${locale}/${slug}/test`} prefetch className="mt-4 block">
          <Button size="lg" className="w-full">
            {c.cta}
          </Button>
        </Link>
        <a
          href={`/${locale}/${slug}/types/${profile.id}/story-card`}
          target="_blank"
          rel="noopener"
          className="mt-3 block text-xs font-medium text-gray-500 underline-offset-2 hover:underline"
        >
          {locale === 'ko'
            ? '📱 인스타 스토리용 이미지 받기'
            : '📱 Get the Instagram-story image'}
        </a>
      </section>

      {/* Other types in this test */}
      <section className="mt-8">
        <h2 className="text-sm font-semibold text-gray-900">{c.otherTypes}</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {siblings
            .filter((s) => s.id !== profile.id)
            .map((s) => (
              <Link
                key={s.id}
                href={`/${locale}/${slug}/types/${s.id}`}
                className="rounded-full border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 hover:border-gray-300"
              >
                {s.name}
              </Link>
            ))}
        </div>
      </section>

      {/* Cross-test exploration loop */}
      <section className="mt-8">
        <h2 className="text-sm font-semibold text-gray-900">{c.otherTests}</h2>
        <div className="mt-3 space-y-2">
          {crossTests.map((t) => (
            <Link
              key={t.slug}
              href={`/${locale}/${t.slug}`}
              prefetch
              className="flex items-center gap-3 rounded-2xl border border-gray-200 bg-white px-4 py-3 hover:border-gray-300"
            >
              <span
                className={`grid h-9 w-9 flex-shrink-0 place-items-center rounded-lg text-lg ${t.accentBg}`}
              >
                {t.emoji}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-bold text-gray-900">
                  {t.title[locale]}
                </span>
                <span className="block truncate text-xs text-gray-500">
                  {t.tagline[locale]}
                </span>
              </span>
              <span aria-hidden className="text-gray-300">
                →
              </span>
            </Link>
          ))}
        </div>
      </section>

      <RelatedArticles slug={slug} locale={locale} />
      <p className="mt-8 text-center text-[11px] text-gray-400">⚠ {c.disclaimer}</p>
      <ResultAd />
    </article>
  );
}
