'use client'

import { useState } from 'react'
import { useLocale, useTranslations } from 'next-intl'
import type { RouteLeg, RouteResult, StationDto } from '@/lib/planner-api'

export default function RouteDiagram({ route }: { route: RouteResult }) {
  const t = useTranslations('planner')
  const locale = useLocale()
  const [copied, setCopied] = useState(false)
  const name = (s: { nameEn: string; nameAr: string }) => (locale === 'ar' ? s.nameAr : s.nameEn)

  async function copyLink() {
    await navigator.clipboard.writeText(window.location.href)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Summary: fare shown prominently */}
      <div className="rounded-xl border border-border p-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm text-muted-foreground">{t('fare')}</p>
            <p className="text-3xl font-bold text-brand">
              {route.fare.priceEgp} <span className="text-lg font-semibold">{t('currency')}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={copyLink}
            className="rounded-md border border-border px-3 py-1.5 text-sm font-medium transition-colors hover:border-brand hover:text-brand"
          >
            <span aria-live="polite">{copied ? t('copied') : t('share')}</span>
          </button>
        </div>
        <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm">
          <li className="font-semibold">≈ {t('minutes', { count: route.estimatedMinutes })}</li>
          <li>{t('stops', { count: route.totalStops })}</li>
          <li>{t('transfers', { count: route.transfers.length })}</li>
        </ul>
      </div>

      {/* Vertical line diagram */}
      <ol className="rounded-xl border border-border p-4">
        {route.legs.map((leg, i) => (
          <li key={`${leg.line.slug}-${i}`}>
            {i > 0 && <TransferRow label={t('changeAt', { station: name(leg.boardAt) })} />}
            <Leg leg={leg} isLast={i === route.legs.length - 1} />
          </li>
        ))}
      </ol>

      {route.approximate && <p className="text-xs text-muted-foreground">{t('approximate')}</p>}
    </div>
  )
}

function Leg({ leg, isLast }: { leg: RouteLeg; isLast: boolean }) {
  const t = useTranslations('planner')
  const locale = useLocale()
  const [expanded, setExpanded] = useState(false)
  const name = (s: { nameEn: string; nameAr: string }) => (locale === 'ar' ? s.nameAr : s.nameEn)
  const color = leg.line.colorHex
  const middle = leg.stops.slice(1, -1)

  return (
    <div>
      {/* Line + direction */}
      <div className="mb-2 flex items-center gap-2">
        <span
          className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold text-white"
          style={{ backgroundColor: color }}
        >
          <span className="flex size-4 items-center justify-center rounded-full bg-white text-[0.65rem]" style={{ color }}>
            {leg.line.number}
          </span>
          {name(leg.line)}
        </span>
        <span className="text-sm font-medium">{t('towards', { station: name(leg.direction) })}</span>
      </div>

      <StopRow color={color} station={leg.boardAt} caption={t('board')} big lineBelow />

      {middle.length > 0 && (
        <div className="flex gap-3">
          <Rail color={color} />
          <div className="py-1">
            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              aria-expanded={expanded}
              className="text-xs font-medium text-muted-foreground hover:text-brand"
            >
              {expanded ? t('hideStops') : t('showStops', { count: middle.length })}
            </button>
            {expanded && (
              <ul className="mt-1 flex flex-col gap-1">
                {middle.map((s) => (
                  <li key={s.slug} className="text-sm text-muted-foreground">
                    {name(s)}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      <StopRow color={color} station={leg.alightAt} caption={isLast ? t('alight') : undefined} big={isLast} />
    </div>
  )
}

/** The coloured vertical line beside the stops */
function Rail({ color }: { color: string }) {
  return (
    <span aria-hidden="true" className="flex w-5 shrink-0 justify-center">
      <span className="w-1.5" style={{ backgroundColor: color }} />
    </span>
  )
}

function StopRow({
  color,
  station,
  caption,
  big = false,
  lineBelow = false,
}: {
  color: string
  station: StationDto
  caption?: string
  big?: boolean
  lineBelow?: boolean
}) {
  const locale = useLocale()
  return (
    <div className="flex items-stretch gap-3">
      <span aria-hidden="true" className="relative flex w-5 shrink-0 justify-center">
        {lineBelow && <span className="absolute top-1/2 bottom-0 w-1.5" style={{ backgroundColor: color }} />}
        {!lineBelow && <span className="absolute top-0 bottom-1/2 w-1.5" style={{ backgroundColor: color }} />}
        <span
          className={`relative my-auto rounded-full border-4 bg-white ${big ? 'size-5' : 'size-4'}`}
          style={{ borderColor: color }}
        />
      </span>
      <div className="py-1.5">
        {caption && <p className="text-xs text-muted-foreground">{caption}</p>}
        <p className={big ? 'font-bold' : 'font-semibold'}>{locale === 'ar' ? station.nameAr : station.nameEn}</p>
      </div>
    </div>
  )
}

function TransferRow({ label }: { label: string }) {
  return (
    <div className="my-3 flex items-center gap-3">
      <span aria-hidden="true" className="flex w-5 shrink-0 justify-center text-muted-foreground">
        ⇅
      </span>
      <p className="rounded-md bg-muted px-2.5 py-1 text-sm font-semibold">{label}</p>
    </div>
  )
}
