'use client'

import { useTranslations, useLocale } from 'next-intl'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

const STATIONS: { value: string; labelAr: string; labelEn: string }[] = [
  { value: 'helwan', labelAr: 'حلوان', labelEn: 'Helwan' },
  { value: 'maadi', labelAr: 'المعادي', labelEn: 'Maadi' },
  { value: 'sadat', labelAr: 'السادات', labelEn: 'Sadat' },
  { value: 'nasser', labelAr: 'ناصر', labelEn: 'Nasser' },
  { value: 'al-shohadaa', labelAr: 'الشهداء', labelEn: 'Al-Shohadaa' },
  { value: 'ataba', labelAr: 'العتبة', labelEn: 'Ataba' },
  { value: 'ghamra', labelAr: 'غمرة', labelEn: 'Ghamra' },
  { value: 'ain-shams', labelAr: 'عين شمس', labelEn: 'Ain Shams' },
  { value: 'new-el-marg', labelAr: 'المرج الجديدة', labelEn: 'New El-Marg' },
  { value: 'shubra-el-kheima', labelAr: 'شبرا الخيمة', labelEn: 'Shubra El-Kheima' },
  { value: 'rod-el-farag', labelAr: 'روض الفرج', labelEn: 'Rod El-Farag' },
  { value: 'dokki', labelAr: 'الدقي', labelEn: 'Dokki' },
  { value: 'giza', labelAr: 'الجيزة', labelEn: 'Giza' },
  { value: 'el-mounib', labelAr: 'المنيب', labelEn: 'El-Mounib' },
  { value: 'adly-mansour', labelAr: 'عدلي منصور', labelEn: 'Adly Mansour' },
  { value: 'heliopolis', labelAr: 'مصر الجديدة', labelEn: 'Heliopolis' },
  { value: 'abbassia', labelAr: 'العباسية', labelEn: 'Abbassia' },
  { value: 'cairo-university', labelAr: 'جامعة القاهرة', labelEn: 'Cairo University' },
]

export default function PlannerWidget() {
  const t = useTranslations('home.planner')
  const locale = useLocale()
  const router = useRouter()

  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')

  function getLabel(s: (typeof STATIONS)[number]) {
    return locale === 'ar' ? s.labelAr : s.labelEn
  }

  function swap() {
    setFrom(to)
    setTo(from)
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (from && to) {
      router.push(`/${locale}/planner?from=${from}&to=${to}`)
    }
  }

  return (
    <div className="w-full rounded-2xl bg-white p-5 shadow-lg ring-1 ring-black/5 sm:p-6">
      <h2 className="mb-4 text-lg font-semibold text-gray-900">{t('title')}</h2>

      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          {/* From */}
          <div className="flex-1">
            <label htmlFor="planner-from" className="mb-1.5 block text-sm font-medium text-gray-700">
              {t('from')}
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute inset-y-0 start-3 flex items-center text-gray-400">
                <CircleIcon className="size-4" />
              </span>
              <select
                id="planner-from"
                value={from}
                onChange={(e) => setFrom(e.target.value)}
                required
                className="w-full appearance-none rounded-lg border border-[--color-border] bg-white py-2.5 ps-9 pe-4 text-sm text-gray-900 focus:border-[--color-metro-blue] focus:ring-2 focus:ring-[--color-metro-blue]/20 focus:outline-none"
              >
                <option value="" disabled>
                  {t('selectStation')}
                </option>
                {STATIONS.filter((s) => s.value !== to).map((s) => (
                  <option key={s.value} value={s.value}>
                    {getLabel(s)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Swap button */}
          <button
            type="button"
            onClick={swap}
            aria-label={t('swap')}
            className="hidden self-end rounded-lg border border-[--color-border] p-2.5 text-gray-500 transition-colors hover:border-[--color-metro-blue] hover:text-[--color-metro-blue] sm:block"
          >
            <SwapIcon />
          </button>

          {/* To */}
          <div className="flex-1">
            <label htmlFor="planner-to" className="mb-1.5 block text-sm font-medium text-gray-700">
              {t('to')}
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute inset-y-0 start-3 flex items-center text-gray-400">
                <LocationPinIcon className="size-4" />
              </span>
              <select
                id="planner-to"
                value={to}
                onChange={(e) => setTo(e.target.value)}
                required
                className="w-full appearance-none rounded-lg border border-[--color-border] bg-white py-2.5 ps-9 pe-4 text-sm text-gray-900 focus:border-[--color-metro-blue] focus:ring-2 focus:ring-[--color-metro-blue]/20 focus:outline-none"
              >
                <option value="" disabled>
                  {t('selectStation')}
                </option>
                {STATIONS.filter((s) => s.value !== from).map((s) => (
                  <option key={s.value} value={s.value}>
                    {getLabel(s)}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Mobile swap */}
        <button
          type="button"
          onClick={swap}
          className="flex items-center justify-center gap-2 rounded-lg border border-[--color-border] py-2 text-sm text-gray-500 hover:border-[--color-metro-blue] hover:text-[--color-metro-blue] sm:hidden"
        >
          <SwapIcon />
          {t('swap')}
        </button>

        <button
          type="submit"
          disabled={!from || !to}
          className="mt-1 flex w-full items-center justify-center gap-2 rounded-lg bg-[--color-metro-blue] py-3 text-sm font-semibold text-white transition-colors hover:bg-[--color-metro-blue-dark] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <SearchIcon />
          {t('search')}
        </button>
      </form>
    </div>
  )
}

function CircleIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <circle cx="8" cy="8" r="5" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="8" cy="8" r="2" fill="currentColor" />
    </svg>
  )
}

function LocationPinIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M8 1.5C5.515 1.5 3.5 3.515 3.5 6c0 3.75 4.5 8.5 4.5 8.5S12.5 9.75 12.5 6c0-2.485-2.015-4.5-4.5-4.5z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <circle cx="8" cy="6" r="1.5" fill="currentColor" />
    </svg>
  )
}

function SwapIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M2 5h12M11 2l3 3-3 3M14 11H2M5 8l-3 3 3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function SearchIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <circle cx="7" cy="7" r="4.5" stroke="currentColor" strokeWidth="1.5" />
      <path d="M10.5 10.5l3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  )
}
