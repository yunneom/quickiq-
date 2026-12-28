import type { Metadata } from 'next';
import { getSiteUrl } from '@/lib/site-url';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  getTranslations,
  unstable_setRequestLocale,
} from 'next-intl/server';
import { locales, type Locale } from '@/i18n';
import { LocaleSwitcher } from '@/components/landing/locale-switcher';
import { ArticleLD } from '@/components/seo/json-ld';

interface PageParams {
  params: { locale: string };
}

export async function generateMetadata({
  params: { locale },
}: PageParams): Promise<Metadata> {
  if (!locales.includes(locale as Locale)) return {};
  const t = await getTranslations({ locale, namespace: 'about' });
  return {
    title: t('title'),
    description: t('subtitle'),
    alternates: {
      canonical: `/${locale}/about`,
      languages: {
        ko: '/ko/about',
        en: '/en/about',
        'x-default': '/ko/about',
      },
    },
  };
}

/**
 * Static SEO landing for the four reasoning domains + the methodology.
 * Boosts E-E-A-T signals (transparent scoring model, named limits)
 * and gives Google a content-dense page to surface for queries like
 * "how is IQ calculated" / "스피어만 G 요인 검사" without competing
 * with the conversion-optimized landing page.
 */
export default async function AboutPage({ params: { locale } }: PageParams) {
  if (!locales.includes(locale as Locale)) notFound();
  unstable_setRequestLocale(locale);
  const t = await getTranslations('about');

  const sections: Array<{ titleKey: string; bodyKey: string }> = [
    { titleKey: 'verbalTitle', bodyKey: 'verbalBody' },
    { titleKey: 'numericalTitle', bodyKey: 'numericalBody' },
    { titleKey: 'spatialTitle', bodyKey: 'spatialBody' },
    { titleKey: 'logicalTitle', bodyKey: 'logicalBody' },
  ];

  const base = getSiteUrl();
  const loc = (locale === 'en' ? 'en' : 'ko') as 'ko' | 'en';

  return (
    <article className="mx-auto max-w-md px-5 pb-12 pt-10">
      <ArticleLD
        headline={t('title')}
        description={t('subtitle')}
        url={`${base}/${locale}/about`}
        locale={loc}
      />
      <h1 className="text-3xl font-extrabold leading-tight text-gray-900">
        {t('title')}
      </h1>
      <p className="mt-3 text-base leading-relaxed text-gray-600">
        {t('subtitle')}
      </p>

      <section className="mt-8 rounded-2xl border border-gray-200 bg-white p-5">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-brand-600">
          {t('methodologyTitle')}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-gray-700">
          {t('methodologyBody')}
        </p>
      </section>

      <h2 className="mt-10 text-base font-semibold text-gray-900">
        {t('categoriesTitle')}
      </h2>
      <ul className="mt-3 space-y-3">
        {sections.map((s) => (
          <li
            key={s.titleKey}
            className="rounded-2xl border border-gray-200 bg-white p-4"
          >
            <p className="text-sm font-semibold text-gray-900">
              {t(s.titleKey)}
            </p>
            <p className="mt-1 text-sm leading-relaxed text-gray-600">
              {t(s.bodyKey)}
            </p>
          </li>
        ))}
      </ul>

      <section className="mt-8 rounded-2xl border border-amber-200 bg-amber-50 p-5">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-amber-700">
          {t('limitsTitle')}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-amber-900">
          {t('limitsBody')}
        </p>
      </section>


      {/* Editorial identity: purpose, how tests are made, limits, contact.
          Reviewers and readers should be able to tell who runs this site
          and what the results can and cannot mean. */}
      <section className="mt-8 rounded-2xl border border-gray-200 bg-white p-5">
        <h2 className="text-base font-semibold text-gray-900">
          {loc === 'ko' ? 'QuickIQ는 어떤 사이트인가요' : 'What QuickIQ is'}
        </h2>
        <p className="mt-2 text-sm leading-7 text-gray-700">
          {loc === 'ko'
            ? 'QuickIQ는 성격 유형, 애착 방식, 사랑의 언어, 에니어그램, 인지 능력처럼 사람마다 다른 반응 패턴을 짧은 문항으로 살펴보는 자기 이해 도구와, 그 결과를 맥락 있게 읽을 수 있도록 돕는 해설 글을 함께 제공하는 사이트입니다. 테스트만 던져놓는 대신 유형별 해설 페이지와 읽을거리를 같이 운영해, 결과를 받은 뒤에도 왜 그런 결과가 나왔는지, 일상에서 어떤 장면과 닮았는지 차분히 돌아볼 수 있게 하는 것이 운영 목적입니다. 모든 테스트는 무료이고 로그인이나 이메일 입력 없이 익명으로 진행됩니다.'
            : 'QuickIQ pairs short self-reflection tests — personality types, attachment styles, love languages, Enneagram and cognitive skills — with explanation articles that help you read the results in context. Every test is free and anonymous, with no sign-up or email required.'}
        </p>
        <h2 className="mt-6 text-base font-semibold text-gray-900">
          {loc === 'ko' ? '테스트는 어떻게 만들어지나요' : 'How the tests are made'}
        </h2>
        <p className="mt-2 text-sm leading-7 text-gray-700">
          {loc === 'ko'
            ? '각 테스트는 널리 알려진 심리학 개념(성인 애착, 사랑의 언어, 16 성격 유형의 네 가지 축 등)을 바탕으로 문항을 구성하고, 응답을 축별 점수로 합산해 가장 가까운 유형으로 분류하는 자기보고식 방식입니다. 문항은 일상 장면을 떠올리기 쉬운 표현으로 다듬고, 결과 해설은 유형 이름만이 아니라 강점, 관계에서의 모습, 주의하면 좋은 지점을 함께 설명하도록 작성합니다. 다만 짧은 문항으로 압축한 만큼 학술 검사나 임상 도구의 정밀도를 대신하지는 못합니다.'
            : 'Each test turns a well-known psychology concept into short self-report questions, sums answers by axis, and maps them to the closest type. Explanations cover strengths, relationship patterns and points to watch — but a short quiz cannot match the precision of academic or clinical instruments.'}
        </p>
        <h2 className="mt-6 text-base font-semibold text-gray-900">
          {loc === 'ko' ? '결과의 한계' : 'Limits of the results'}
        </h2>
        <p className="mt-2 text-sm leading-7 text-gray-700">
          {loc === 'ko'
            ? '유형 결과는 "당신은 이런 사람이다"라는 단정이 아니라, 응답한 순간의 경향을 요약한 참고 자료입니다. 같은 사람도 상황과 컨디션, 최근 경험에 따라 답이 달라질 수 있고, 성격·애착 테스트는 전문 심리검사나 정신건강 진단을 대신하지 않습니다. 결과가 마음에 걸린다면 유형 이름보다 해설 속 구체적인 장면이 내 일상과 얼마나 닮았는지를 기준으로 읽어보시고, 중요한 결정의 근거로 삼지는 마세요. 마음 건강에 실제 어려움이 있다면 전문가 상담을 권합니다.'
            : 'A type result summarises how you answered today; it is not a verdict on who you are and does not replace professional assessment or mental-health diagnosis. If you are struggling, please consider talking to a qualified professional.'}
        </p>
        <h2 className="mt-6 text-base font-semibold text-gray-900">
          {loc === 'ko' ? '문의' : 'Contact'}
        </h2>
        <p className="mt-2 text-sm leading-7 text-gray-700">
          {loc === 'ko'
            ? '테스트 내용, 결과 해설, 개인정보 관련 문의는 문의 페이지에서 보내실 수 있습니다. 잘못된 설명이나 오해를 부를 수 있는 표현을 발견하셨다면 알려주세요. 확인 후 수정하겠습니다.'
            : 'Questions about tests, explanations or privacy can be sent through the contact page. If you spot an inaccurate or misleading explanation, let us know and we will review it.'}{' '}
          <Link
            href={`/${locale}/contact`}
            className="font-medium text-brand-600 underline-offset-2 hover:underline"
          >
            {loc === 'ko' ? '문의 페이지로 가기' : 'Go to the contact page'}
          </Link>
        </p>
      </section>

      <div className="mt-8 text-center">
        <Link
          href={`/${locale}`}
          className="text-sm font-medium text-brand-600 underline-offset-2 hover:underline"
        >
          ← {t('back')}
        </Link>
      </div>
      <LocaleSwitcher />
    </article>
  );
}
