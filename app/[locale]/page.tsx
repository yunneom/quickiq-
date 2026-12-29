import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getTranslations, unstable_setRequestLocale } from 'next-intl/server';
import { LocaleSwitcher } from '@/components/landing/locale-switcher';
import { TEST_CATALOG } from '@/lib/tests/catalog';
import { ARTICLES } from '@/lib/articles/articles';
import { locales, type Locale } from '@/i18n';

const HUB_COPY = {
  ko: {
    brand: 'QUICKIQ',
    headline: '당신을 알아가는\n10가지 테스트',
    sub: '무료 응시 · 결과 즉시 확인\n로그인·이메일 입력 없이 익명으로 진행',
    timeLabel: (m: number) => `${m}분`,
    qLabel: (n: number) => `${n}문항`,
    cta: '응시하기',
    disclaimer: '⚠ 모든 테스트는 추정·재미 목적이며 임상 진단이 아닙니다.',
    footerAbout: 'About',
    footerPrivacy: '개인정보',
    footerTerms: '이용약관',
  },
  en: {
    brand: 'QUICKIQ',
    headline: '10 tests to\nknow yourself',
    sub: 'Free · Instant results\nAnonymous · no sign-up, no email',
    timeLabel: (m: number) => `${m} min`,
    qLabel: (n: number) => `${n} Q`,
    cta: 'Start',
    disclaimer: '⚠ All tests are for estimation/entertainment, not a clinical diagnosis.',
    footerAbout: 'About',
    footerPrivacy: 'Privacy',
    footerTerms: 'Terms',
  },
} as const;

const GUIDE_COPY = {
  ko: {
    sections: [
      {
        title: 'QuickIQ 테스트, 이렇게 활용하세요',
        body: 'QuickIQ의 10가지 테스트는 성격, 애착 방식, 사랑의 언어, 인지 능력처럼 사람마다 다른 반응 패턴을 짧은 문항으로 살펴보는 자기 이해 도구입니다. 각 테스트는 2~7분 안에 끝나고, 로그인이나 이메일 입력 없이 익명으로 진행됩니다. 결과는 즉시 확인할 수 있으며, 유형별 해설 페이지에서 강점, 관계에서의 모습, 주의하면 좋은 지점을 함께 읽을 수 있습니다.',
      },
      {
        title: '결과를 읽는 법',
        body: '유형 결과는 "당신은 이런 사람이다"라는 단정이 아니라, 지금의 응답 경향을 요약한 참고 자료입니다. 같은 사람도 상황과 컨디션에 따라 답이 달라질 수 있고, 특히 성격·애착 테스트는 전문 심리검사나 진단을 대신하지 않습니다. 결과가 마음에 걸린다면 유형 이름보다 해설 속 구체적인 장면이 내 일상과 얼마나 닮았는지를 기준으로 읽어보세요. 친구나 연인과 결과를 비교하면 서로의 반응 차이를 이야기하는 좋은 출발점이 됩니다.',
      },
    ],
    faqTitle: '자주 묻는 질문',
    faqs: [
      {
        q: '무료인가요?',
        a: '네, 모든 테스트는 무료이고 회원가입이 필요 없습니다.',
      },
      {
        q: '결과는 정확한가요?',
        a: '짧은 자기보고식 문항이라 재미와 자기 성찰용으로 보시는 게 맞습니다. 중요한 결정을 내릴 근거로 쓰지는 마세요.',
      },
      {
        q: '개인정보는 어떻게 되나요?',
        a: '응답은 익명으로 처리되며, 자세한 내용은 개인정보처리방침에서 확인할 수 있습니다.',
      },
    ],
    footerContact: '문의',
  },
  en: {
    sections: [
      {
        title: 'How to use QuickIQ tests',
        body: 'QuickIQ offers ten short tests covering personality, attachment style, love languages, and cognitive skills. Each test takes two to seven minutes, runs anonymously with no sign-up or email, and shows your result immediately. Every result links to a detailed type page explaining strengths, relationship patterns, and points to watch.',
      },
      {
        title: 'Reading your result',
        body: 'A type result is not a verdict on who you are. It summarises how you answered today, and answers can shift with mood and situation. These tests are for self-reflection and fun; they do not replace professional psychological assessment or diagnosis. If a result sticks with you, compare the concrete scenes in the explanation with your daily life rather than focusing on the label alone.',
      },
    ],
    faqTitle: 'Frequently asked questions',
    faqs: [
      {
        q: 'Is it free?',
        a: 'Yes. Every test is free and needs no account.',
      },
      {
        q: 'How accurate is it?',
        a: 'Treat results as a starting point for reflection, not as a basis for important decisions.',
      },
      {
        q: 'What about my data?',
        a: 'Responses are handled anonymously; see the privacy policy for details.',
      },
    ],
    footerContact: 'Contact',
  },
} as const;

export async function generateMetadata({
  params: { locale },
}: {
  params: { locale: string };
}): Promise<Metadata> {
  const c = HUB_COPY[locale as 'ko' | 'en'] ?? HUB_COPY.ko;
  const title =
    locale === 'en'
      ? 'QuickIQ — 10 personality & cognitive tests'
      : 'QuickIQ — 무료 심리테스트 10종';
  return {
    title,
    description: c.sub.replace(/\n/g, ' '),
    alternates: {
      canonical: `/${locale}`,
      languages: { ko: '/ko', en: '/en', 'x-default': '/ko' },
    },
  };
}

/**
 * Multi-test hub — replaces the IQ-only landing now that the suite has
 * fanned out to 6 tests. The IQ landing moved to /[locale]/iq; all other
 * tests already live at their own slug. Card order is curated by market
 * fit: famous tests first (MBTI, Teto/Egen, Attachment), then niche.
 */
export default async function HubPage({
  params: { locale },
}: {
  params: { locale: string };
}) {
  if (!locales.includes(locale as Locale)) notFound();
  unstable_setRequestLocale(locale);
  const loc = (locale === 'en' ? 'en' : 'ko') as 'ko' | 'en';
  const c = HUB_COPY[loc];
  const guide = GUIDE_COPY[loc];
  const tp = await getTranslations({ locale, namespace: 'puzzles' });

  return (
    <>
      <div className="mx-auto flex min-h-screen max-w-md flex-col px-5 pb-10 pt-12">
        <header className="text-xs font-semibold uppercase tracking-[0.3em] text-brand-600">
          {c.brand}
        </header>

        <div className="mt-8">
          <h1 className="whitespace-pre-line text-4xl font-extrabold leading-tight text-gray-900">
            {c.headline}
          </h1>
          <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-gray-600">
            {c.sub}
          </p>
        </div>

        <ul className="mt-8 flex-1 space-y-3">
          {TEST_CATALOG.map((t) => (
            <li key={t.slug}>
              <Link
                href={`/${locale}/${t.slug}`}
                prefetch
                className="group block rounded-2xl border border-gray-200 bg-white p-4 transition hover:border-gray-300 hover:shadow-md"
                data-testid={`hub-card-${t.slug}`}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`grid h-12 w-12 flex-shrink-0 place-items-center rounded-xl text-2xl ${t.accentBg}`}
                  >
                    {t.emoji}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className={`text-[10px] font-bold uppercase tracking-widest ${t.accentText}`}>
                        {t.eyebrow}
                      </p>
                      <p className="flex-shrink-0 text-[11px] font-medium text-gray-400">
                        {c.timeLabel(t.minutes)} · {c.qLabel(t.questions)}
                      </p>
                    </div>
                    <p className="mt-1 text-base font-bold text-gray-900">
                      {t.title[loc]}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-gray-600">
                      {t.tagline[loc]}
                    </p>
                  </div>
                  <span
                    aria-hidden
                    className="self-center text-lg text-gray-300 transition group-hover:translate-x-0.5 group-hover:text-gray-500"
                  >
                    →
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>


        <Link
          href={`/${locale}/puzzles`}
          className="mt-3 flex items-center gap-3 rounded-2xl border border-gray-200 bg-white p-4 transition hover:border-gray-300 hover:shadow-md"
          data-testid="hub-card-puzzles"
        >
          <span className="grid h-12 w-12 flex-shrink-0 place-items-center rounded-xl bg-amber-50 text-2xl">
            ♟️
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-base font-bold text-gray-900">{tp('hubLink')}</span>
            <span className="mt-1 block text-xs leading-relaxed text-gray-600">{tp('hubLinkSub')}</span>
          </span>
          <span aria-hidden className="text-lg text-gray-300">→</span>
        </Link>

        {/* Editorial guide below the test list. The hub was previously
            only a list of cards, which read as a thin content page;
            this explains what the tests are and how to read results. */}
        <div className="mt-10 space-y-4">
          {guide.sections.map((sec) => (
            <section
              key={sec.title}
              className="rounded-2xl border border-gray-200 bg-white p-5"
            >
              <h2 className="text-base font-semibold text-gray-900">
                {sec.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-gray-600">
                {sec.body}
              </p>
            </section>
          ))}
          <section className="rounded-2xl border border-gray-200 bg-white p-5">
            <h2 className="text-base font-semibold text-gray-900">
              {guide.faqTitle}
            </h2>
            <dl className="mt-3 space-y-3">
              {guide.faqs.map((f) => (
                <div key={f.q}>
                  <dt className="text-sm font-semibold text-gray-900">{f.q}</dt>
                  <dd className="mt-1 text-sm leading-relaxed text-gray-600">
                    {f.a}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        </div>

        {/* Editorial reading — explanation articles next to the tests,
            so the hub is content, not only a list of action cards. */}
        <section className="mt-10">
          <h2 className="text-base font-semibold text-gray-900">
            {locale === 'en' ? 'Reading: understand your results' : '읽을거리 — 결과를 더 깊이 이해하기'}
          </h2>
          <div className="mt-3 space-y-2">
            {ARTICLES.slice(0, 4).map((a) => (
              <Link
                key={a.slug}
                href={`/${locale}/articles/${a.slug}`}
                className="block rounded-2xl border border-gray-200 bg-white px-4 py-3 hover:border-gray-300"
              >
                <span className="block text-sm font-bold text-gray-900">{a[loc].title}</span>
                <span className="mt-1 block text-xs leading-relaxed text-gray-500">{a[loc].description}</span>
              </Link>
            ))}
          </div>
          <Link
            href={`/${locale}/articles`}
            className="mt-3 inline-block text-sm font-medium text-brand-600 underline-offset-2 hover:underline"
          >
            {locale === 'en' ? 'All articles →' : '해설 글 전체 보기 →'}
          </Link>
        </section>

        <div className="mt-8">
          <p className="text-center text-[11px] leading-relaxed text-gray-500">
            {c.disclaimer}
          </p>
          <div className="mt-3 flex justify-center gap-4 text-xs text-gray-400">
            <Link href={`/${locale}/tests`} className="underline-offset-2 hover:underline">
              {locale === 'en' ? 'All tests' : '전체 테스트'}
            </Link>
            <Link href={`/${locale}/articles`} className="underline-offset-2 hover:underline">
              {locale === 'en' ? 'Reading' : '읽을거리'}
            </Link>
            <Link href={`/${locale}/about`} className="underline-offset-2 hover:underline">
              {c.footerAbout}
            </Link>
            <Link href={`/${locale}/privacy`} className="underline-offset-2 hover:underline">
              {c.footerPrivacy}
            </Link>
            <Link href={`/${locale}/terms`} className="underline-offset-2 hover:underline">
              {c.footerTerms}
            </Link>
            <Link href={`/${locale}/contact`} className="underline-offset-2 hover:underline">
              {guide.footerContact}
            </Link>
          </div>
          <LocaleSwitcher />
        </div>
      </div>
    </>
  );
}
