import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { unstable_setRequestLocale } from 'next-intl/server';
import { locales, type Locale } from '@/i18n';
import { getBusinessInfo } from '@/lib/legal/business';

const COPY = {
  ko: {
    title: '문의하기 | QuickIQ',
    description:
      'QuickIQ 테스트, 결제, 개인정보 관련 문의 방법과 답변 안내입니다.',
    h1: '문의하기',
    intro:
      '테스트 이용, 결제·리포트 발송, 개인정보 관련 궁금한 점이 있으면 아래 이메일로 문의해 주세요. 문의 내용을 확인한 뒤 영업일 기준 2~3일 안에 답변드립니다.',
    emailLabel: '이메일',
    telLabel: '전화',
    topicsTitle: '문의 전에 확인해 보세요',
    topics: [
      {
        title: '결제했는데 리포트가 오지 않았어요',
        body: '결제 직후 입력하신 이메일로 PDF 리포트가 자동 발송됩니다. 5분 이상 도착하지 않으면 스팸함을 먼저 확인해 주시고, 그래도 없으면 결제 이메일 주소와 결제 일시를 적어 문의해 주세요.',
      },
      {
        title: '테스트 결과가 이상해요',
        body: '모든 테스트는 짧은 자기보고식 문항으로 추정한 결과이며 임상 진단이 아닙니다. 상황과 컨디션에 따라 답이 달라질 수 있습니다. 결과 해설을 읽는 법은 각 테스트 소개 페이지에서 안내하고 있습니다.',
      },
      {
        title: '개인정보 삭제를 요청하고 싶어요',
        body: '결제 이메일과 응시 결과의 보관·파기 방침은 개인정보처리방침에 안내되어 있습니다. 삭제 요청은 아래 이메일로 보내 주시면 본인 확인 후 처리합니다.',
      },
    ],
    privacy: '개인정보처리방침',
    terms: '이용약관',
    back: '← 홈으로',
  },
  en: {
    title: 'Contact | QuickIQ',
    description:
      'How to contact QuickIQ about tests, payments, reports, and privacy.',
    h1: 'Contact us',
    intro:
      'Questions about a test, a payment or report delivery, or your data? Email us below and we will reply within two to three business days.',
    emailLabel: 'Email',
    telLabel: 'Phone',
    topicsTitle: 'Before you write',
    topics: [
      {
        title: 'I paid but the report never arrived',
        body: 'The PDF report is sent automatically to the email you entered at checkout. If it has not arrived after five minutes, check your spam folder first, then email us with the checkout email address and payment time.',
      },
      {
        title: 'My result looks wrong',
        body: 'Every test is a short self-report estimate, not a clinical assessment, and answers can shift with mood and situation. Each test landing page explains how to read the result.',
      },
      {
        title: 'I want my data deleted',
        body: 'The privacy policy explains how checkout emails and responses are kept and deleted. Send a deletion request to the email below and we will process it after verifying your identity.',
      },
    ],
    privacy: 'Privacy Policy',
    terms: 'Terms',
    back: '← Home',
  },
} as const;

export async function generateMetadata({
  params: { locale },
}: {
  params: { locale: string };
}): Promise<Metadata> {
  const c = COPY[locale as 'ko' | 'en'] ?? COPY.ko;
  return {
    title: c.title,
    description: c.description,
    alternates: {
      canonical: `/${locale}/contact`,
      languages: {
        ko: '/ko/contact',
        en: '/en/contact',
        'x-default': '/ko/contact',
      },
    },
  };
}

export default function ContactPage({
  params: { locale },
}: {
  params: { locale: string };
}) {
  if (!locales.includes(locale as Locale)) notFound();
  unstable_setRequestLocale(locale);
  const loc = (locale === 'en' ? 'en' : 'ko') as 'ko' | 'en';
  const c = COPY[loc];
  const business = getBusinessInfo();

  return (
    <article className="mx-auto max-w-md px-5 pb-12 pt-10">
      <nav aria-label="breadcrumb" className="text-[11px] text-gray-500">
        <Link href={`/${locale}`} className="hover:underline">
          {c.back}
        </Link>
      </nav>
      <h1 className="mt-4 text-3xl font-extrabold leading-tight text-gray-900">
        {c.h1}
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-gray-600">{c.intro}</p>

      {business && (
        <section className="mt-8 rounded-2xl border border-gray-200 bg-white p-5">
          <dl className="space-y-3 text-sm">
            <div>
              <dt className="font-semibold text-gray-900">{c.emailLabel}</dt>
              <dd className="mt-1">
                <a
                  href={`mailto:${business.email}`}
                  className="text-brand-600 underline-offset-2 hover:underline"
                >
                  {business.email}
                </a>
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-gray-900">{c.telLabel}</dt>
              <dd className="mt-1 text-gray-600">{business.tel}</dd>
            </div>
          </dl>
        </section>
      )}

      <h2 className="mt-10 text-base font-semibold text-gray-900">
        {c.topicsTitle}
      </h2>
      <div className="mt-3 space-y-3">
        {c.topics.map((topic) => (
          <section
            key={topic.title}
            className="rounded-2xl border border-gray-200 bg-white p-5"
          >
            <h3 className="text-sm font-semibold text-gray-900">
              {topic.title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-gray-600">
              {topic.body}
            </p>
          </section>
        ))}
      </div>

      <div className="mt-8 flex justify-center gap-4 text-xs text-gray-400">
        <Link
          href={`/${locale}/privacy`}
          className="underline-offset-2 hover:underline"
        >
          {c.privacy}
        </Link>
        <Link
          href={`/${locale}/terms`}
          className="underline-offset-2 hover:underline"
        >
          {c.terms}
        </Link>
      </div>
    </article>
  );
}
