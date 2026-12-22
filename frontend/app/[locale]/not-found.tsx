import Link from 'next/link'
import { useLocale, useTranslations } from 'next-intl'

export default function NotFound() {
  const t = useTranslations('notFound')
  const locale = useLocale()

  return (
    <section className="flex flex-1 items-center justify-center px-4 py-24">
      <div className="max-w-md text-center">
        <p className="text-7xl font-bold text-brand">404</p>
        <h1 className="mt-4 text-2xl font-semibold">{t('title')}</h1>
        <p className="mt-3 text-foreground/70">{t('description')}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            href={`/${locale}`}
            className="rounded-lg bg-brand px-5 py-2.5 font-medium text-white hover:bg-brand-dark"
          >
            {t('home')}
          </Link>
          <Link
            href={`/${locale}/planner`}
            className="rounded-lg border border-brand px-5 py-2.5 font-medium text-brand hover:bg-brand-light"
          >
            {t('planner')}
          </Link>
        </div>
      </div>
    </section>
  )
}
