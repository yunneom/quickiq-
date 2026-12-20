'use client';

import { useState } from 'react';

interface FaqEntry {
  q: string;
  a: string;
}

interface Props {
  locale: 'ko' | 'en';
  faqs: FaqEntry[];
}

const COPY = {
  ko: {
    title: '자주 묻는 질문',
    guide: [
      {
        title: '이 테스트는 무엇을 보나요?',
        body: '짧은 자기보고식 문항으로 지금의 반응 경향을 살펴봅니다. 정답이 있는 시험이 아니니, 평소 모습에 가장 가까운 답을 고르는 것이 결과를 읽는 데 도움이 됩니다. 문항마다 오래 고민하기보다 처음 떠오른 답을 선택해 보세요.',
      },
      {
        title: '결과 읽는 법',
        body: '결과 유형은 단정이 아니라 응답 경향의 요약입니다. 유형 이름만 보지 말고 해설 속 구체적인 장면이 내 일상과 얼마나 닮았는지, 강점과 주의할 지점이 실제 관계에서 어떻게 나타나는지를 함께 읽어보세요. 친구나 연인과 비교하면 서로의 차이를 이야기하는 출발점이 됩니다.',
      },
      {
        title: '주의할 점',
        body: '이 테스트는 재미와 자기 성찰을 위한 추정 도구이며, 전문 심리검사나 임상 진단을 대신하지 않습니다. 상황과 컨디션에 따라 답이 달라질 수 있으니, 중요한 결정의 근거로 삼지는 마세요.',
      },
    ],
  },
  en: {
    title: 'Frequently asked questions',
    guide: [
      {
        title: 'What does this test look at?',
        body: 'Short self-report questions sketch how you tend to respond right now. There are no right answers, so pick the option closest to your usual behaviour rather than overthinking each item.',
      },
      {
        title: 'Reading your result',
        body: 'A type result summarises your answers; it is not a verdict. Compare the concrete scenes in the explanation with your daily life, and read the strengths and watch-outs alongside the label. Comparing results with a friend or partner is a good way to talk about how you differ.',
      },
      {
        title: 'Please note',
        body: 'This test is an estimation tool for fun and self-reflection. It does not replace professional psychological assessment or diagnosis, and answers can shift with mood and situation, so do not base important decisions on it.',
      },
    ],
  },
} as const;

/**
 * Mobile-friendly accordion + invisible FaqPage JSON-LD payload emitted
 * via app/[locale]/<slug>/page.tsx. The JSON-LD lives in the page (not
 * this client component) so Google sees it without JS execution.
 */
export function TestFaq({ locale, faqs }: Props) {
  const c = COPY[locale];
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <section className="mt-10" aria-labelledby="test-faq-title">
      <h2
        id="test-faq-title"
        className="text-base font-semibold text-gray-900"
      >
        {c.title}
      </h2>
      <div className="mt-3 space-y-2">
        {faqs.map((f, i) => {
          const open = openIdx === i;
          return (
            <div
              key={f.q}
              className="overflow-hidden rounded-2xl border border-gray-200 bg-white"
            >
              <button
                type="button"
                onClick={() => setOpenIdx(open ? null : i)}
                aria-expanded={open}
                className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left"
              >
                <span className="text-sm font-semibold text-gray-900">
                  {f.q}
                </span>
                <span
                  aria-hidden
                  className={`text-base text-gray-400 transition-transform ${
                    open ? 'rotate-180' : ''
                  }`}
                >
                  ▾
                </span>
              </button>
              {/* Always in the DOM, collapsed with `hidden`: the page's
                  FAQPage JSON-LD marks these answers up, and Google
                  requires the marked-up text to be present on the page. */}
              <div
                hidden={!open}
                className="border-t border-gray-100 px-4 py-3 text-sm leading-relaxed text-gray-700"
              >
                {f.a}
              </div>
            </div>
          );
        })}
      </div>
      {/* Visible editorial guide on every test landing. Landings were
          mostly a headline, bullets and a collapsed FAQ, which reads
          as thin content; these paragraphs are always rendered. */}
      <div className="mt-6 space-y-4">
        {c.guide.map((sec) => (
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
      </div>
    </section>
  );
}
