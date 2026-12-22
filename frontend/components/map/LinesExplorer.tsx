'use client'

import dynamic from 'next/dynamic'
import { useRouter, useSearchParams } from 'next/navigation'
import { useLocale, useTranslations } from 'next-intl'
import { useCallback } from 'react'
import { METRO_LINES, getLine, linesAtStation } from '@/lib/metro-lines'

// Leaflet needs `window`, so the map renders only in the browser
const MetroMap = dynamic(() => import('./MetroMap'), {
  ssr: false,
  loading: () => <div className="h-full w-full animate-pulse bg-muted" />,
})

export default function LinesExplorer() {
  const t = useTranslations('linesPage')
  const locale = useLocale()
  const router = useRouter()
  const searchParams = useSearchParams()
  const selected = getLine(searchParams.get('line'))

  const selectLine = useCallback(
    (slug: string | null) => {
      const query = slug ? `?line=${slug}` : ''
      router.replace(`/${locale}/lines${query}`, { scroll: false })
    },
    [router, locale],
  )

  const name = (item: { nameEn: string; nameAr: string }) => (locale === 'ar' ? item.nameAr : item.nameEn)

  return (
    <div className="flex flex-col gap-6">
      {/* Line picker */}
      <div role="group" aria-label={t('pickLine')} className="flex flex-wrap gap-2">
        <button
          onClick={() => selectLine(null)}
          aria-pressed={!selected}
          className="rounded-full border border-border px-4 py-2 text-sm font-medium transition-colors hover:border-brand aria-pressed:border-charcoal aria-pressed:bg-charcoal aria-pressed:text-white dark:aria-pressed:border-neutral-200 dark:aria-pressed:bg-neutral-200 dark:aria-pressed:text-neutral-900"
        >
          {t('allLines')}
        </button>
        {METRO_LINES.map((line) => {
          const active = selected?.slug === line.slug
          return (
            <button
              key={line.slug}
              onClick={() => selectLine(active ? null : line.slug)}
              aria-pressed={active}
              className="inline-flex items-center gap-2 rounded-full border-2 px-4 py-2 text-sm font-semibold transition-colors"
              style={{
                borderColor: line.colorHex,
                backgroundColor: active ? line.colorHex : 'transparent',
                color: active ? '#ffffff' : undefined,
              }}
            >
              {/* Number badge: colour is never the only signal */}
              <span
                aria-hidden="true"
                className="flex size-5 items-center justify-center rounded-full text-xs font-bold"
                style={{ backgroundColor: active ? '#ffffff' : line.colorHex, color: active ? line.colorHex : '#ffffff' }}
              >
                {line.number}
              </span>
              {name(line)}
            </button>
          )
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
        {/* Map */}
        <div className="h-[60vh] min-h-80 overflow-hidden rounded-xl border border-border lg:h-[70vh]">
          <MetroMap
            selectedSlug={selected?.slug ?? null}
            onSelectLine={selectLine}
            locale={locale}
            label={t('mapLabel')}
          />
        </div>

        {/* Station list for the selected line */}
        <aside
          aria-live="polite"
          className="max-h-[70vh] overflow-y-auto rounded-xl border border-border p-4"
        >
          {selected ? (
            <>
              <h2 className="mb-1 flex items-center gap-2 text-lg font-bold" style={{ color: selected.colorHex }}>
                <span
                  aria-hidden="true"
                  className="flex size-6 items-center justify-center rounded-full text-sm text-white"
                  style={{ backgroundColor: selected.colorHex }}
                >
                  {selected.number}
                </span>
                {name(selected)}
              </h2>
              <p className="mb-4 text-sm text-muted-foreground">
                {t('stationCount', { count: selected.stations.length })}
              </p>
              <ol className="relative">
                {selected.stations.map((station, i) => {
                  const others = linesAtStation(station.slug).filter((l) => l.slug !== selected.slug)
                  const isEnd = i === 0 || i === selected.stations.length - 1
                  return (
                    <li key={station.slug} className="relative flex gap-3 pb-3 ps-1 last:pb-0">
                      {/* Line segment + station dot */}
                      <span aria-hidden="true" className="relative flex w-4 shrink-0 justify-center">
                        {i < selected.stations.length - 1 && (
                          <span className="absolute top-2.5 h-full w-1" style={{ backgroundColor: selected.colorHex }} />
                        )}
                        <span
                          className={`relative mt-1 rounded-full border-[3px] bg-white ${isEnd || others.length ? 'size-4' : 'size-3'}`}
                          style={{ borderColor: others.length ? '#323232' : selected.colorHex }}
                        />
                      </span>
                      <span className="flex flex-col">
                        <span className={`text-sm ${isEnd ? 'font-bold' : 'font-medium'}`}>{name(station)}</span>
                        {others.length > 0 && (
                          <span className="flex flex-wrap items-center gap-1 text-xs text-muted-foreground">
                            {t('changeTo')}
                            {others.map((l) => (
                              <button
                                key={l.slug}
                                onClick={() => selectLine(l.slug)}
                                className="rounded px-1.5 py-0.5 font-semibold text-white"
                                style={{ backgroundColor: l.colorHex }}
                              >
                                {name(l)}
                              </button>
                            ))}
                          </span>
                        )}
                      </span>
                    </li>
                  )
                })}
              </ol>
            </>
          ) : (
            <p className="text-sm text-muted-foreground">{t('selectHint')}</p>
          )}
        </aside>
      </div>

      <p className="text-xs text-muted-foreground">{t('approximateNote')}</p>
    </div>
  )
}
