import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { hasLocale } from 'next-intl'
import { getFormatter, getTranslations } from 'next-intl/server'
import { CheckIcon, ChevronRightIcon } from 'lucide-react'
import { routing, type Locale } from '@/i18n/routing'
import ApplicationForm from '@/components/careers/ApplicationForm'
import FreeToApplyNotice from '@/components/careers/FreeToApplyNotice'
import { formatJobDate, getOpenJob, getOpenJobs, type EmploymentType, type JobPost } from '@/lib/jobs'

export function generateStaticParams() {
  return getOpenJobs().map((job) => ({ slug: job.slug }))
}

async function load(params: PageProps<'/[locale]/careers/[slug]'>['params']) {
  const { locale: requested, slug } = await params
  const locale: Locale = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale
  const job = getOpenJob(slug)
  if (!job) notFound()
  return { locale, job }
}

export async function generateMetadata({ params }: PageProps<'/[locale]/careers/[slug]'>): Promise<Metadata> {
  const { locale, job } = await load(params)
  return { title: job.title[locale], description: job.description[locale][0] }
}

export default async function JobPage({ params }: PageProps<'/[locale]/careers/[slug]'>) {
  const { locale, job } = await load(params)
  const t = await getTranslations('careers')
  const format = await getFormatter()
  const date = (iso: string) => formatJobDate(iso, locale)
  const title = job.title[locale]

  const facts = [
    { label: t('department'), value: t(`departments.${job.department}`) },
    { label: t('jobType'), value: t(`types.${job.employmentType}`) },
    { label: t('location'), value: job.location[locale] },
    { label: t('vacanciesLabel'), value: format.number(job.vacancies) },
    { label: t('job.postedOn'), value: <time dateTime={job.opensAt}>{date(job.opensAt)}</time> },
  ]

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6">
      <script
        type="application/ld+json"
        // JSON-LD for Google job search. Escape "<" so the JSON can never close the script tag.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jobPostingJsonLd(job, locale)).replace(/</g, '\\u003c') }}
      />

      <nav aria-label={t('job.breadcrumb')} className="mb-6 text-sm">
        <ol className="flex flex-wrap items-center gap-1.5 text-muted-foreground">
          <li>
            <Link href={`/${locale}/careers`} className="hover:text-brand hover:underline">
              {t('title')}
            </Link>
          </li>
          <li aria-hidden="true">
            <ChevronRightIcon className="size-4 rtl:rotate-180" />
          </li>
          <li aria-current="page" className="font-medium text-foreground">
            {title}
          </li>
        </ol>
      </nav>

      <header className="mb-8">
        <div className="mb-3 flex flex-wrap gap-2 text-xs font-medium">
          <span className="rounded-full bg-brand-light px-2.5 py-0.5 text-brand">{t(`departments.${job.department}`)}</span>
          <span className="rounded-full bg-muted px-2.5 py-0.5 text-foreground/80">{t(`types.${job.employmentType}`)}</span>
        </div>
        <h1 className="text-3xl font-bold sm:text-4xl">{title}</h1>
      </header>

      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_20rem]">
        {/* Key facts come first on small screens, beside the content on large ones */}
        <aside className="lg:order-last">
          <div className="flex flex-col gap-4 lg:sticky lg:top-24">
            <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
              <p className="text-sm text-muted-foreground">{t('closingDate')}</p>
              <p className="mb-4 text-lg font-semibold">
                <time dateTime={job.closesAt}>{date(job.closesAt)}</time>
              </p>
              <dl className="mb-5 flex flex-col gap-3 border-t border-border pt-4 text-sm">
                {facts.map((fact) => (
                  <div key={fact.label} className="flex justify-between gap-4">
                    <dt className="text-muted-foreground">{fact.label}</dt>
                    <dd className="text-end font-medium">{fact.value}</dd>
                  </div>
                ))}
              </dl>
              <a
                href="#apply"
                className="flex w-full items-center justify-center rounded-lg bg-brand py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-dark"
              >
                {t('job.applyNow')}
              </a>
            </div>
            <FreeToApplyNotice text={t('freeNotice')} className="hidden lg:flex" />
          </div>
        </aside>

        <div className="flex min-w-0 flex-col gap-10">
          <section aria-labelledby="about-heading">
            <h2 id="about-heading" className="mb-3 text-xl font-bold">
              {t('job.about')}
            </h2>
            <div className="flex flex-col gap-4 leading-relaxed text-foreground/90">
              {job.description[locale].map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </section>

          <section aria-labelledby="requirements-heading">
            <h2 id="requirements-heading" className="mb-3 text-xl font-bold">
              {t('job.requirements')}
            </h2>
            <ul className="flex flex-col gap-2.5">
              {job.requirements[locale].map((item) => (
                <li key={item} className="flex items-start gap-3 leading-relaxed">
                  <CheckIcon aria-hidden="true" className="mt-1 size-4 shrink-0 text-brand" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          <FreeToApplyNotice text={t('freeNotice')} className="lg:hidden" />

          <section id="apply" aria-labelledby="apply-heading" className="scroll-mt-24 rounded-2xl border border-border p-5 sm:p-6">
            <h2 id="apply-heading" className="mb-4 text-xl font-bold">
              {t('form.title')}
            </h2>
            <ApplicationForm jobSlug={job.slug} jobTitle={title} />
          </section>
        </div>
      </div>
    </div>
  )
}

const SCHEMA_EMPLOYMENT_TYPE: Record<EmploymentType, string> = {
  full_time: 'FULL_TIME',
  part_time: 'PART_TIME',
  contract: 'CONTRACTOR',
  internship: 'INTERN',
}

/** schema.org JobPosting: https://developers.google.com/search/docs/appearance/structured-data/job-posting */
function jobPostingJsonLd(job: JobPost, locale: Locale) {
  const escape = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  const description =
    job.description[locale].map((p) => `<p>${escape(p)}</p>`).join('') +
    `<ul>${job.requirements[locale].map((r) => `<li>${escape(r)}</li>`).join('')}</ul>`

  return {
    '@context': 'https://schema.org',
    '@type': 'JobPosting',
    title: job.title[locale],
    description,
    datePosted: job.opensAt,
    validThrough: job.closesAt,
    employmentType: SCHEMA_EMPLOYMENT_TYPE[job.employmentType],
    totalJobOpenings: job.vacancies,
    inLanguage: locale,
    hiringOrganization: {
      '@type': 'Organization',
      name: locale === 'ar' ? 'مترو القاهرة' : 'Cairo Metro',
      sameAs: 'https://cairometro.gov.eg',
    },
    jobLocation: {
      '@type': 'Place',
      address: { '@type': 'PostalAddress', addressLocality: 'Cairo', addressCountry: 'EG' },
    },
    directApply: true,
  }
}
