import { useTranslations } from 'next-intl'
import Link from 'next/link'
import { Suspense } from 'react'
import { io } from 'next/cache'
import PlannerWidget from '@/components/home/PlannerWidget'

export default async function HomePage({ params }: PageProps<'/[locale]'>) {
  const { locale } = await params
  return (
    <>
      <HeroSection locale={locale} />
      <AlertsBanner locale={locale} />
      <LinesSection locale={locale} />
      <NewsSection locale={locale} />
    </>
  )
}

/* ─── Hero ──────────────────────────────────────────────────────────────── */

function HeroSection({ locale }: { locale: string }) {
  const t = useTranslations('home')

  return (
    <section
      className="relative overflow-hidden bg-[--color-metro-blue-dark] pb-16 pt-14 text-white"
      aria-label="Hero"
    >
      {/* Background pattern */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-10"
        style={{
          backgroundImage: `repeating-linear-gradient(
            45deg,
            transparent,
            transparent 40px,
            rgba(255,255,255,0.3) 40px,
            rgba(255,255,255,0.3) 41px
          )`,
        }}
      />

      {/* Line color stripe at bottom */}
      <div
        aria-hidden="true"
        className="absolute bottom-0 start-0 end-0 flex h-1.5"
      >
        <div className="flex-1 bg-[--color-line-1]" />
        <div className="flex-1 bg-[--color-line-2]" />
        <div className="flex-1 bg-[--color-line-3]" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid gap-10 lg:grid-cols-2 lg:items-center lg:gap-16">
          {/* Text */}
          <div>
            <h1 className="mb-3 text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
              {t('heroTitle')}
            </h1>
            <p className="mb-8 text-xl text-blue-200 sm:text-2xl">{t('heroSubtitle')}</p>

            {/* Quick stat chips */}
            <div className="flex flex-wrap gap-3 text-sm">
              <StatChip
                icon="🚇"
                label={locale === 'ar' ? '3 خطوط' : '3 Lines'}
              />
              <StatChip
                icon="📍"
                label={locale === 'ar' ? '+100 محطة' : '100+ Stations'}
              />
              <StatChip
                icon="🕐"
                label={locale === 'ar' ? 'يومي 5ص–12م' : 'Daily 5am–12am'}
              />
            </div>
          </div>

          {/* Planner widget */}
          <div>
            <PlannerWidget />
          </div>
        </div>
      </div>
    </section>
  )
}

function StatChip({ icon, label }: { icon: string; label: string }) {
  return (
    <span className="flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1.5 font-medium">
      <span aria-hidden="true">{icon}</span>
      {label}
    </span>
  )
}

/* ─── Alerts banner ─────────────────────────────────────────────────────── */

const PLACEHOLDER_ALERTS = [
  {
    id: 1,
    type: 'info' as const,
    titleAr: 'تحويل مؤقت بمحطة الشهداء – حتى 20 ديسمبر',
    titleEn: 'Temporary diversion at Al-Shohadaa Station – until 20 Dec',
    hrefAr: '/ar/alerts/1',
    hrefEn: '/en/alerts/1',
  },
]

function AlertsBanner({ locale }: { locale: string }) {
  const t = useTranslations('home.alerts')
  const alerts = PLACEHOLDER_ALERTS

  if (!alerts.length) return null

  return (
    <section
      aria-label={t('title')}
      className="border-b border-[--color-border] bg-[--color-alert-warning-bg]"
    >
      <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <span
              aria-hidden="true"
              className="mt-0.5 shrink-0 rounded bg-[--color-alert-warning] p-1 text-white"
            >
              <WarningIcon />
            </span>
            <ul className="space-y-0.5">
              {alerts.map((a) => (
                <li key={a.id} className="text-sm font-medium text-yellow-900">
                  <Link
                    href={locale === 'ar' ? a.hrefAr : a.hrefEn}
                    className="hover:underline"
                  >
                    {locale === 'ar' ? a.titleAr : a.titleEn}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <Link
            href={`/${locale}/alerts`}
            className="shrink-0 text-sm font-medium text-yellow-800 hover:underline"
          >
            {t('viewAll')} →
          </Link>
        </div>
      </div>
    </section>
  )
}

function WarningIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <path
        d="M7 1L13 12H1L7 1z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path d="M7 5.5v3M7 10h.01" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  )
}

/* ─── Lines section ─────────────────────────────────────────────────────── */

const METRO_LINES = [
  {
    number: 1,
    color: '--color-line-1',
    colorHex: '#E2231A',
    nameAr: 'الخط الأول',
    nameEn: 'Line 1',
    routeAr: 'حلوان ↔ المرج الجديدة',
    routeEn: 'Helwan ↔ New El-Marg',
    stations: 35,
    slug: 'line-1',
  },
  {
    number: 2,
    color: '--color-line-2',
    colorHex: '#0057A8',
    nameAr: 'الخط الثاني',
    nameEn: 'Line 2',
    routeAr: 'شبرا الخيمة ↔ المنيب',
    routeEn: 'Shubra El-Kheima ↔ El-Mounib',
    stations: 20,
    slug: 'line-2',
  },
  {
    number: 3,
    color: '--color-line-3',
    colorHex: '#009D44',
    nameAr: 'الخط الثالث',
    nameEn: 'Line 3',
    routeAr: 'عدلي منصور ↔ كيت كات',
    routeEn: 'Adly Mansour ↔ Kit Kat',
    stations: 34,
    slug: 'line-3',
  },
]

function LinesSection({ locale }: { locale: string }) {
  const t = useTranslations('home.lines')

  return (
    <section aria-labelledby="lines-heading" className="bg-white py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <h2 id="lines-heading" className="mb-8 text-2xl font-bold text-gray-900 sm:text-3xl">
          {t('title')}
        </h2>
        <div className="grid gap-5 sm:grid-cols-3">
          {METRO_LINES.map((line) => (
            <article
              key={line.number}
              className="group overflow-hidden rounded-xl border border-[--color-border] bg-white shadow-sm transition-shadow hover:shadow-md"
            >
              {/* Color bar */}
              <div
                className="h-2 w-full"
                style={{ backgroundColor: line.colorHex }}
                aria-hidden="true"
              />
              <div className="p-5">
                <div className="mb-1 flex items-baseline justify-between">
                  <h3
                    className="text-lg font-bold"
                    style={{ color: line.colorHex }}
                  >
                    {locale === 'ar' ? line.nameAr : line.nameEn}
                  </h3>
                  <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-600">
                    {line.stations} {t('stations')}
                  </span>
                </div>
                <p className="mb-4 text-sm text-gray-500">
                  {locale === 'ar' ? line.routeAr : line.routeEn}
                </p>
                <Link
                  href={`/${locale}/lines/${line.slug}`}
                  className="inline-flex items-center gap-1 text-sm font-medium text-[--color-metro-blue] hover:underline"
                >
                  {t('viewLine')}
                  <span aria-hidden="true" className="transition-transform group-hover:translate-x-0.5 rtl:rotate-180">→</span>
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ─── News section ──────────────────────────────────────────────────────── */

const PLACEHOLDER_POSTS = [
  {
    id: 1,
    slug: 'line-3-extension-2025',
    titleAr: 'الانتهاء من امتداد الخط الثالث نحو مطار القاهرة بحلول 2025',
    titleEn: 'Line 3 Extension to Cairo Airport Set for 2025 Completion',
    excerptAr: 'تواصل أعمال التوسعة على الخط الثالث للمترو بوتيرة متسارعة، مع توقع افتتاح المحطات الجديدة قبل نهاية العام.',
    excerptEn: 'Construction on the Line 3 extension continues at a rapid pace, with new stations expected to open before the end of the year.',
    categoryAr: 'مشاريع',
    categoryEn: 'Projects',
    date: '2024-12-10',
  },
  {
    id: 2,
    slug: 'new-ticket-machines',
    titleAr: 'تركيب أجهزة تذاكر ذكية جديدة في 20 محطة',
    titleEn: 'New Smart Ticketing Machines Installed at 20 Stations',
    excerptAr: 'تم تركيب أجهزة تذاكر ذكية جديدة تدعم الدفع الإلكتروني وبطاقات المترو في عشرين محطة رئيسية.',
    excerptEn: 'New smart ticketing machines supporting digital payment and metro cards have been installed at twenty major stations.',
    categoryAr: 'تحديثات',
    categoryEn: 'Updates',
    date: '2024-11-28',
  },
  {
    id: 3,
    slug: 'ramadan-schedule',
    titleAr: 'مواعيد عمل المترو خلال شهر رمضان المبارك',
    titleEn: 'Metro Operating Hours During Ramadan',
    excerptAr: 'تعلن هيئة مترو القاهرة عن توسيع ساعات العمل خلال شهر رمضان المبارك لاستيعاب الطلب المتزايد.',
    excerptEn: 'Cairo Metro Authority announces extended operating hours during the holy month of Ramadan to meet increased demand.',
    categoryAr: 'إعلانات',
    categoryEn: 'Announcements',
    date: '2024-11-15',
  },
]

function NewsSection({ locale }: { locale: string }) {
  const t = useTranslations('home.news')

  return (
    <section aria-labelledby="news-heading" className="bg-[--color-muted-bg] py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mb-8 flex items-baseline justify-between gap-4">
          <h2 id="news-heading" className="text-2xl font-bold text-gray-900 sm:text-3xl">
            {t('title')}
          </h2>
          <Link
            href={`/${locale}/news`}
            className="shrink-0 text-sm font-medium text-[--color-metro-blue] hover:underline"
          >
            {t('viewAll')} →
          </Link>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {PLACEHOLDER_POSTS.map((post) => (
            <article
              key={post.id}
              className="group flex flex-col overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-black/5 transition-shadow hover:shadow-md"
            >
              {/* Thumbnail placeholder */}
              <div className="h-40 bg-gradient-to-br from-[--color-metro-blue-light] to-blue-100" aria-hidden="true" />

              <div className="flex flex-1 flex-col p-5">
                <div className="mb-2 flex items-center gap-2">
                  <span className="rounded-full bg-[--color-metro-blue-light] px-2.5 py-0.5 text-xs font-medium text-[--color-metro-blue]">
                    {locale === 'ar' ? post.categoryAr : post.categoryEn}
                  </span>
                  <time dateTime={post.date} className="text-xs text-gray-400">
                    <Suspense fallback={post.date}>
                      <FormattedDate date={post.date} locale={locale} />
                    </Suspense>
                  </time>
                </div>

                <h3 className="mb-2 font-semibold text-gray-900 leading-snug group-hover:text-[--color-metro-blue]">
                  <Link href={`/${locale}/news/${post.slug}`} className="hover:underline">
                    {locale === 'ar' ? post.titleAr : post.titleEn}
                  </Link>
                </h3>

                <p className="mb-4 flex-1 text-sm text-gray-500 leading-relaxed line-clamp-2">
                  {locale === 'ar' ? post.excerptAr : post.excerptEn}
                </p>

                <Link
                  href={`/${locale}/news/${post.slug}`}
                  className="inline-flex items-center gap-1 text-sm font-medium text-[--color-metro-blue] hover:underline"
                >
                  {t('readMore')}
                  <span aria-hidden="true" className="transition-transform group-hover:translate-x-0.5 rtl:rotate-180">→</span>
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

async function FormattedDate({ date, locale }: { date: string; locale: string }) {
  await io()
  return (
    <>
      {new Date(date).toLocaleDateString(locale === 'ar' ? 'ar-EG' : 'en-GB', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })}
    </>
  )
}
