'use client'

import Link from 'next/link'
import { useRef, useState, type DragEvent, type FormEvent, type ReactNode } from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { CircleAlertIcon, CircleCheckIcon, CloudUploadIcon, FileTextIcon, LoaderCircleIcon, XIcon } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import {
  ApplicationError,
  COVER_LETTER_MAX,
  CV_ACCEPT,
  CV_EXTENSIONS,
  CV_MAX_BYTES,
  submitApplication,
} from '@/lib/careers-api'

type Field = 'fullName' | 'email' | 'phone' | 'cv' | 'coverLetter' | 'consent'
type Values = { fullName: string; email: string; phone: string; coverLetter: string; consent: boolean; cv: File | null }
type Errors = Partial<Record<Field, string>>

// Order of the fields on the page: the first invalid one gets focus on submit
const FIELDS: Field[] = ['fullName', 'email', 'phone', 'cv', 'coverLetter', 'consent']
const SUBMIT_ERRORS = ['network', 'not_found', 'job_closed', 'duplicate_application', 'rate_limited', 'file_too_large', 'invalid_file']

/** Arabic-Indic and Persian digits → ASCII, then drop spaces, dashes, dots and brackets */
function normalizePhone(raw: string) {
  return raw
    .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[\u06f0-\u06f9]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[\s\-.()]/g, '')
}

/** Returns a message key under careers.form.errors, or undefined when the value is valid */
function validate(field: Field, values: Values): string | undefined {
  switch (field) {
    case 'fullName': {
      const name = values.fullName.trim()
      if (!name) return 'fullNameRequired'
      if (name.split(/\s+/).length < 2) return 'fullNameShort'
      return
    }
    case 'email': {
      const email = values.email.trim()
      if (!email) return 'emailRequired'
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return 'emailInvalid'
      return
    }
    case 'phone': {
      const phone = normalizePhone(values.phone)
      if (!phone) return 'phoneRequired'
      // Egyptian mobile numbers: 010, 011, 012, 015 + 8 digits, with optional +20 / 0020
      if (!/^(?:\+20|0020|0)?1[0125]\d{8}$/.test(phone)) return 'phoneInvalid'
      return
    }
    case 'cv': {
      const cv = values.cv
      if (!cv) return 'cvRequired'
      const ext = cv.name.split('.').pop()?.toLowerCase() ?? ''
      if (!(CV_EXTENSIONS as readonly string[]).includes(ext) || cv.size === 0) return 'cvType'
      if (cv.size > CV_MAX_BYTES) return 'cvSize'
      return
    }
    case 'coverLetter':
      return values.coverLetter.length > COVER_LETTER_MAX ? 'coverLetterLong' : undefined
    case 'consent':
      return values.consent ? undefined : 'consentRequired'
  }
}

function validateAll(values: Values): Errors {
  const errors: Errors = {}
  for (const field of FIELDS) {
    const error = validate(field, values)
    if (error) errors[field] = error
  }
  return errors
}

type Status = { state: 'idle' } | { state: 'submitting' } | { state: 'success' } | { state: 'error'; code: string }

export default function ApplicationForm({ jobSlug, jobTitle }: { jobSlug: string; jobTitle: string }) {
  const t = useTranslations('careers.form')
  const locale = useLocale()
  const [values, setValues] = useState<Values>({ fullName: '', email: '', phone: '', coverLetter: '', consent: false, cv: null })
  const [errors, setErrors] = useState<Errors>({})
  // Errors show after the first submit attempt, then update as the user types
  const [attempted, setAttempted] = useState(false)
  const [status, setStatus] = useState<Status>({ state: 'idle' })
  const [dragging, setDragging] = useState(false)
  const formRef = useRef<HTMLFormElement>(null)
  const cvInputRef = useRef<HTMLInputElement>(null)
  const successRef = useRef<HTMLHeadingElement>(null)

  function update<K extends keyof Values>(field: K, value: Values[K]) {
    const next = { ...values, [field]: value }
    setValues(next)
    if (attempted) setErrors((prev) => ({ ...prev, [field]: validate(field, next) }))
  }

  function setCv(file: File | null) {
    update('cv', file)
    // Show file errors (wrong type, too big) straight away, without waiting for submit
    const next = { ...values, cv: file }
    setErrors((prev) => ({ ...prev, cv: file || attempted ? validate('cv', next) : undefined }))
  }

  function clearCv() {
    setCv(null)
    if (cvInputRef.current) cvInputRef.current.value = ''
    cvInputRef.current?.focus()
  }

  function onDrop(e: DragEvent<HTMLLabelElement>) {
    e.preventDefault()
    setDragging(false)
    const file = e.dataTransfer.files[0]
    if (file) setCv(file)
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (status.state === 'submitting') return
    setAttempted(true)
    const found = validateAll(values)
    setErrors(found)
    const firstInvalid = FIELDS.find((field) => found[field])
    if (firstInvalid) {
      formRef.current?.querySelector<HTMLElement>(`#apply-${firstInvalid}`)?.focus()
      return
    }

    setStatus({ state: 'submitting' })
    try {
      await submitApplication(jobSlug, {
        fullName: values.fullName.trim(),
        email: values.email.trim(),
        phone: normalizePhone(values.phone),
        coverLetter: values.coverLetter.trim(),
        cv: values.cv!,
        locale,
      })
      setStatus({ state: 'success' })
      requestAnimationFrame(() => successRef.current?.focus())
    } catch (err) {
      const code = err instanceof ApplicationError && SUBMIT_ERRORS.includes(err.code) ? err.code : 'unknown'
      setStatus({ state: 'error', code })
    }
  }

  if (status.state === 'success') {
    return (
      <div role="status" className="flex flex-col items-start gap-3 rounded-xl bg-green-50 p-6 dark:bg-green-950/40">
        <CircleCheckIcon aria-hidden="true" className="size-8 text-green-700 dark:text-green-400" />
        <h3 ref={successRef} tabIndex={-1} className="text-lg font-semibold outline-none">
          {t('successTitle')}
        </h3>
        <p className="text-sm leading-relaxed text-foreground/80">
          {t('successBody', { name: values.fullName.trim(), job: jobTitle })}
        </p>
        <Link href={`/${locale}/careers`} className="text-sm font-medium text-brand hover:underline">
          {t('backToJobs')}
        </Link>
      </div>
    )
  }

  const submitting = status.state === 'submitting'
  const errorText = (field: Field) => (errors[field] ? t(`errors.${errors[field]}`) : null)
  const describedBy = (field: Field, hasHint = false) =>
    [hasHint && `apply-${field}-hint`, errors[field] && `apply-${field}-error`].filter(Boolean).join(' ') || undefined

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
      <p className="-mt-2 text-sm text-muted-foreground">{t('intro')}</p>
      <div className="grid gap-5 sm:grid-cols-2">
        <FieldShell field="fullName" label={t('fullName')} hint={t('fullNameHint')} error={errorText('fullName')} className="sm:col-span-2">
          <Input
            id="apply-fullName"
            name="fullName"
            autoComplete="name"
            required
            value={values.fullName}
            onChange={(e) => update('fullName', e.target.value)}
            aria-invalid={Boolean(errors.fullName)}
            aria-describedby={describedBy('fullName', true)}
            className="h-10"
          />
        </FieldShell>

        <FieldShell field="email" label={t('email')} error={errorText('email')}>
          <Input
            id="apply-email"
            name="email"
            type="email"
            dir="ltr"
            autoComplete="email"
            placeholder="name@example.com"
            required
            value={values.email}
            onChange={(e) => update('email', e.target.value)}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={describedBy('email')}
            className="h-10 rtl:text-right"
          />
        </FieldShell>

        <FieldShell field="phone" label={t('phone')} hint={t('phoneHint')} error={errorText('phone')}>
          <Input
            id="apply-phone"
            name="phone"
            type="tel"
            inputMode="tel"
            dir="ltr"
            autoComplete="tel"
            placeholder="010 1234 5678"
            required
            value={values.phone}
            onChange={(e) => update('phone', e.target.value)}
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={describedBy('phone', true)}
            className="h-10 rtl:text-right"
          />
        </FieldShell>
      </div>

      {/* CV upload: the native input stays focusable (sr-only); the label is the drop zone */}
      <div className="flex flex-col gap-1.5">
        <span id="apply-cv-label" className="text-sm font-medium">
          {t('cv')} <RequiredMark />
        </span>
        <input
          ref={cvInputRef}
          id="apply-cv"
          name="cv"
          type="file"
          accept={CV_ACCEPT}
          required
          onChange={(e) => setCv(e.target.files?.[0] ?? null)}
          aria-labelledby="apply-cv-label"
          aria-invalid={Boolean(errors.cv)}
          aria-describedby={describedBy('cv', true)}
          className="peer sr-only"
        />
        <label
          htmlFor="apply-cv"
          onDragOver={(e) => {
            e.preventDefault()
            setDragging(true)
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          data-dragging={dragging || undefined}
          data-invalid={Boolean(errors.cv) || undefined}
          className="flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 border-dashed border-border px-4 py-6 text-center transition-colors hover:border-brand peer-focus-visible:border-brand peer-focus-visible:ring-3 peer-focus-visible:ring-ring/50 data-dragging:border-brand data-dragging:bg-brand-light data-invalid:border-destructive"
        >
          {values.cv ? (
            <>
              <FileTextIcon aria-hidden="true" className="size-7 text-brand" />
              <span className="max-w-full truncate text-sm font-medium" dir="auto">
                {values.cv.name}
              </span>
              <span className="text-xs text-muted-foreground">
                {formatSize(values.cv.size, locale)} · <span className="font-medium text-brand">{t('cvChange')}</span>
              </span>
            </>
          ) : (
            <>
              <CloudUploadIcon aria-hidden="true" className="size-7 text-muted-foreground" />
              <span className="text-sm">
                <span className="font-semibold text-brand">{t('cvChoose')}</span> {t('cvDrag')}
              </span>
            </>
          )}
          <span id="apply-cv-hint" className="text-xs text-muted-foreground">
            {t('cvHint')}
          </span>
        </label>
        {values.cv && (
          <button
            type="button"
            onClick={clearCv}
            className="inline-flex items-center gap-1 self-start rounded text-sm text-muted-foreground hover:text-destructive"
          >
            <XIcon aria-hidden="true" className="size-4" />
            {t('cvRemove')}
          </button>
        )}
        <FieldError field="cv" message={errorText('cv')} />
      </div>

      <FieldShell field="coverLetter" label={t('coverLetter')} optional hint={t('coverLetterHint')} error={errorText('coverLetter')}>
        <Textarea
          id="apply-coverLetter"
          name="coverLetter"
          rows={5}
          maxLength={COVER_LETTER_MAX}
          value={values.coverLetter}
          onChange={(e) => update('coverLetter', e.target.value)}
          aria-invalid={Boolean(errors.coverLetter)}
          aria-describedby={[describedBy('coverLetter', true), 'apply-coverLetter-count'].filter(Boolean).join(' ')}
          className="min-h-28"
        />
        <span id="apply-coverLetter-count" className="text-end text-xs text-muted-foreground">
          {t('charactersLeft', { count: COVER_LETTER_MAX - values.coverLetter.length })}
        </span>
      </FieldShell>

      {/* Consent notice, required by the Personal Data Protection Law (No. 151 of 2020) */}
      <div className="flex flex-col gap-1.5">
        <div className="flex items-start gap-3 rounded-xl bg-muted/60 p-4">
          <input
            id="apply-consent"
            name="consent"
            type="checkbox"
            required
            checked={values.consent}
            onChange={(e) => update('consent', e.target.checked)}
            aria-invalid={Boolean(errors.consent)}
            aria-describedby={describedBy('consent')}
            className="mt-0.5 size-4 shrink-0 accent-brand"
          />
          <label htmlFor="apply-consent" className="text-sm leading-relaxed">
            {t('consent')} <RequiredMark />
          </label>
        </div>
        <FieldError field="consent" message={errorText('consent')} />
      </div>

      {status.state === 'error' && (
        <div role="alert" className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
          <CircleAlertIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          {t(`submitErrors.${status.code}`)}
        </div>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="flex w-full items-center justify-center gap-2 rounded-lg bg-brand px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-dark disabled:cursor-wait disabled:opacity-70 sm:w-auto sm:self-start"
      >
        {submitting && <LoaderCircleIcon aria-hidden="true" className="size-4 animate-spin" />}
        {submitting ? t('submitting') : t('submit')}
      </button>
    </form>
  )
}

function FieldShell({
  field,
  label,
  hint,
  error,
  optional = false,
  className = '',
  children,
}: {
  field: Field
  label: string
  hint?: string
  error: string | null
  optional?: boolean
  className?: string
  children: ReactNode
}) {
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      <label htmlFor={`apply-${field}`} className="text-sm font-medium">
        {label} {!optional && <RequiredMark />}
      </label>
      {hint && (
        <span id={`apply-${field}-hint`} className="-mt-1 text-xs text-muted-foreground">
          {hint}
        </span>
      )}
      {children}
      <FieldError field={field} message={error} />
    </div>
  )
}

function FieldError({ field, message }: { field: Field; message: string | null }) {
  if (!message) return null
  return (
    <p id={`apply-${field}-error`} className="flex items-center gap-1.5 text-sm text-destructive">
      <CircleAlertIcon aria-hidden="true" className="size-4 shrink-0" />
      {message}
    </p>
  )
}

/** Visual marker only: the inputs carry `required` for assistive technology */
function RequiredMark() {
  return (
    <span aria-hidden="true" className="text-brand">
      *
    </span>
  )
}

function formatSize(bytes: number, locale: string) {
  const mb = bytes / (1024 * 1024)
  const nf = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 })
  return mb >= 1 ? `${nf.format(mb)} MB` : `${nf.format(Math.max(1, Math.round(bytes / 1024)))} KB`
}
