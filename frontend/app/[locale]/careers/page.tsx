import type { Metadata } from 'next'
import { Suspense } from 'react'
import { hasLocale } from 'next-intl'
import { getFormatter, getTranslations } from 'next-intl/server'
import { GraduationCapIcon, ShieldCheckIcon, TrainFrontIcon, TrendingUpIcon } from 'lucide-react'
import { routing, type Locale } from '@/i18n/routing'
import FreeToApplyNotice from '@/components/careers/FreeToApplyNotice'
import JobsBrowser, { JobsView, type FacetOption, type JobCardData } from '@/components/careers/JobsBrowser'
import { DEPARTMENTS, EMPLOYMENT_TYPES, formatJobDate, getOpenJobs, type JobPost } from '@/lib/jobs'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('careers')
  return { title: t('title'), description: t('subtitle') }
}

const BENEFITS = [
  { key: 'insurance', Icon: ShieldCheckIcon },
  { key: 'training', Icon: GraduationCapIcon },
  { key: 'impact', Icon: TrainFrontIcon },
  { key: 'growth', Icon: TrendingUpIcon },
] as const

const STEPS = ['find', 'apply', 'hear'] as const

export default async function CareersPage({ params }: PageProps<'/[locale]/careers'>) {
  const { locale: requested } = await params
  const locale: Locale = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale
  const t = await getTranslations('careers')
  const format = await getFormatter()

  const jobs = getOpenJobs()
  const cards: JobCardData[] = jobs.map((job) => ({
    slug: job.slug,
    href: `/${locale}/careers/${job.slug}`,
    title: job.title[locale],
    summary: job.description[locale][0] ?? '',
    department: job.department,
    departmentLabel: t(`departments.${job.department}`),
    employmentType: job.employmentType,
    typeLabel: t(`types.${job.employmentType}`),
    location: job.location[locale],
    vacanciesLabel: t('vacancies', { count: job.vacancies }),
    closesLabel: formatJobDate(job.closesAt, locale),
    closesAt: job.closesAt,
  }))

  // Filter options: only departments and types that have open jobs, with counts
  const facet = <T extends string>(values: T[], key: (job: JobPost) => T, label: (value: T) => string): FacetOption<T>[] =>
    values
      .map((value) => ({ value, label: label(value), count: jobs.filter((job) => key(job) === value).length }))
      .filter((option) => option.count > 0)
  const departments = facet(DEPARTMENTS, (job) => job.department, (d) => t(`departments.${d}`))
  const types = facet(EMPLOYMENT_TYPES, (job) => job.employmentType, (type) => t(`types.${type}`))

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6">
      <h1 className="mb-2 text-3xl font-bold sm:text-4xl">{t('title')}</h1>
      <p className="mb-10 max-w-2xl text-muted-foreground">{t('subtitle')}</p>

      <section aria-labelledby="open-positions-heading" className="mb-16">
        <h2 id="open-positions-heading" className="mb-5 text-2xl font-bold">
          {t('openPositions')}
        </h2>
        {/* The filters read ?department=&type= in the browser; until then every job is listed (and in the HTML for search engines) */}
        <Suspense fallback={<JobsView jobs={cards} departments={departments} types={types} disabled />}>
          <JobsBrowser jobs={cards} departments={departments} types={types} />
        </Suspense>
      </section>

      <section aria-labelledby="why-heading" className="mb-16">
        <h2 id="why-heading" className="mb-6 text-2xl font-bold">
          {t('why.title')}
        </h2>
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {BENEFITS.map(({ key, Icon }) => (
            <li key={key} className="rounded-xl border border-border p-5">
              <span className="mb-4 flex size-10 items-center justify-center rounded-lg bg-brand-light text-brand">
                <Icon aria-hidden="true" className="size-5" />
              </span>
              <h3 className="mb-1.5 font-semibold">{t(`why.${key}.title`)}</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">{t(`why.${key}.body`)}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="how-heading">
        <h2 id="how-heading" className="mb-6 text-2xl font-bold">
          {t('how.title')}
        </h2>
        <ol className="mb-6 grid gap-5 sm:grid-cols-3">
          {STEPS.map((key, i) => (
            <li key={key} className="flex gap-4">
              <span
                aria-hidden="true"
                className="flex size-9 shrink-0 items-center justify-center rounded-full bg-charcoal text-sm font-bold text-white dark:bg-neutral-200 dark:text-neutral-900"
              >
                {format.number(i + 1)}
              </span>
              <div>
                <h3 className="mb-1 font-semibold">{t(`how.${key}.title`)}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{t(`how.${key}.body`)}</p>
              </div>
            </li>
          ))}
        </ol>
        <FreeToApplyNotice text={t('freeNotice')} />
      </section>
    </div>
  )
}
