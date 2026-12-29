import Link from 'next/link';
import { useTranslations } from 'next-intl';

export function TestCta({ locale }: { locale: string }) {
  const t = useTranslations('puzzles');
  return (
    <div className="mt-5 rounded-2xl bg-brand-50 p-4">
      <p className="text-base font-bold text-gray-900">{t('ctaTitle')}</p>
      <p className="mt-1 text-sm text-gray-600">{t('ctaBody')}</p>
      <Link
        href={`/${locale}/iq`}
        className="mt-3 inline-block text-base font-bold text-brand-700 underline underline-offset-4"
      >
        {t('cta')} →
      </Link>
    </div>
  );
}
