'use client'

import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { useLocale, useTranslations } from 'next-intl'
import { CalendarClockIcon, MapPinIcon, UsersIcon } from 'lucide-react'
import type { Department, EmploymentType } from '@/lib/jobs'

/** A job already localised on the server, so the browser needs no job data or formatting */
export type JobCardData = {
  slug: string
  href: string
  title: string
  summary: string
  department: Department
  departmentLabel: string
  employmentType: EmploymentType
  typeLabel: string
  location: string
  vacanciesLabel: string
  /** Formatted closing date */
  closesLabel: string
  closesAt: string
}

export type FacetOption<T extends string> = { value: T; label: string; count: number }

type Props = {
  jobs: JobCardData[]
  departments: FacetOption<Department>[]
  types: FacetOption<EmploymentType>[]
}

/** Job list filtered by ?department= and ?type=, so a filtered list can be shared */
export default function JobsBrowser({ jobs, departments, types }: Props) {
  const locale = useLocale()
  const router = useRouter()
  const searchParams = useSearchParams()
  // Ignore unknown values from hand-edited URLs
  const department = departments.find((d) => d.value === searchParams.get('department'))?.value ?? ''
  const type = types.find((t) => t.value === searchParams.get('type'))?.value ?? ''

  function setFilters(next: { department?: string; type?: string }) {
    const params = new URLSearchParams()
    const d = next.department ?? department
    const t = next.type ?? type
    if (d) params.set('department', d)
    if (t) params.set('type', t)
    const query = params.toString()
    router.replace(`/${locale}/careers${query ? `?${query}` : ''}`, { scroll: false })
  }

  return (
    <JobsView
      jobs={jobs}
      departments={departments}
      types={types}
      department={department}
      type={type}
      onDepartmentChange={(value) => setFilters({ department: value })}
      onTypeChange={(value) => setFilters({ type: value })}
      onClear={() => router.replace(`/${locale}/careers`, { scroll: false })}
    />
  )
}

type ViewProps = Props & {
  department?: string
  type?: string
  onDepartmentChange?: (value: string) => void
  onTypeChange?: (value: string) => void
  onClear?: () => void
  /** Server-rendered fallback before the filters load: shows every job */
  disabled?: boolean
}

export function JobsView({
  jobs,
  departments,
  types,
  department = '',
  type = '',
  onDepartmentChange,
  onTypeChange,
  onClear,
  disabled = false,
}: ViewProps) {
  const t = useTranslations('careers')
  const shown = jobs.filter((job) => (!department || job.department === department) && (!type || job.employmentType === type))
  const filtered = Boolean(department || type)

  if (jobs.length === 0) {
    return <p className="rounded-xl border border-dashed border-border p-8 text-center text-muted-foreground">{t('noJobs')}</p>
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-3 rounded-xl border border-border bg-muted/50 p-4 sm:flex-row sm:items-end">
        <FilterSelect
          id="filter-department"
          label={t('department')}
          allLabel={t('allDepartments')}
          value={department}
          options={departments}
          onChange={onDepartmentChange}
          disabled={disabled}
        />
        <FilterSelect
          id="filter-type"
          label={t('jobType')}
          allLabel={t('allTypes')}
          value={type}
          options={types}
          onChange={onTypeChange}
          disabled={disabled}
        />
        {filtered && (
          <button
            type="button"
            onClick={onClear}
            className="h-10 shrink-0 rounded-lg border border-border bg-background px-4 text-sm font-medium transition-colors hover:border-brand hover:text-brand"
          >
            {t('clearFilters')}
          </button>
        )}
      </div>

      <p aria-live="polite" className="text-sm text-muted-foreground">
        {t('showing', { shown: shown.length, total: jobs.length })}
      </p>

      {shown.length > 0 ? (
        <ul className="grid gap-4 md:grid-cols-2">
          {shown.map((job) => (
            <li key={job.slug} className="flex">
              <JobCard job={job} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="flex flex-col items-center gap-4 rounded-xl border border-dashed border-border p-8 text-center">
          <p className="text-muted-foreground">{t('noResults')}</p>
          <button
            type="button"
            onClick={onClear}
            className="rounded-lg bg-brand px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-brand-dark"
          >
            {t('clearFilters')}
          </button>
        </div>
      )}
    </div>
  )
}

function FilterSelect<T extends string>({
  id,
  label,
  allLabel,
  value,
  options,
  onChange,
  disabled,
}: {
  id: string
  label: string
  allLabel: string
  value: string
  options: FacetOption<T>[]
  onChange?: (value: string) => void
  disabled: boolean
}) {
  return (
    <div className="flex flex-1 flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
        disabled={disabled}
        className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-60 dark:scheme-dark"
      >
        <option value="">{allLabel}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label} ({option.count})
          </option>
        ))}
      </select>
    </div>
  )
}

function JobCard({ job }: { job: JobCardData }) {
  const t = useTranslations('careers')

  return (
    <article className="group relative flex w-full flex-col rounded-xl border border-border bg-card p-5 shadow-sm transition-shadow focus-within:ring-2 focus-within:ring-brand hover:shadow-md">
      <div className="mb-3 flex flex-wrap gap-2 text-xs font-medium">
        <span className="rounded-full bg-brand-light px-2.5 py-0.5 text-brand">{job.departmentLabel}</span>
        <span className="rounded-full bg-muted px-2.5 py-0.5 text-foreground/80">{job.typeLabel}</span>
      </div>

      <h3 className="mb-2 text-lg font-semibold leading-snug group-hover:text-brand">
        {/* Stretched link: the whole card opens the job */}
        <Link href={job.href} className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none">
          {job.title}
        </Link>
      </h3>

      <p className="mb-4 line-clamp-2 flex-1 text-sm leading-relaxed text-muted-foreground">{job.summary}</p>

      <dl className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
        <div className="flex items-center gap-1.5">
          <dt className="sr-only">{t('location')}</dt>
          <MapPinIcon aria-hidden="true" className="size-4 shrink-0" />
          <dd>{job.location}</dd>
        </div>
        <div className="flex items-center gap-1.5">
          <dt className="sr-only">{t('vacanciesLabel')}</dt>
          <UsersIcon aria-hidden="true" className="size-4 shrink-0" />
          <dd>{job.vacanciesLabel}</dd>
        </div>
        <div className="flex items-center gap-1.5 font-medium text-foreground/80">
          <dt className="sr-only">{t('closingDate')}</dt>
          <CalendarClockIcon aria-hidden="true" className="size-4 shrink-0" />
          <dd>
            {t.rich('applyBy', {
              date: job.closesLabel,
              time: (chunks) => <time dateTime={job.closesAt}>{chunks}</time>,
            })}
          </dd>
        </div>
      </dl>
    </article>
  )
}
