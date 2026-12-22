'use client'

import { useEffect, useState } from 'react'
import dynamic from 'next/dynamic'
import { useRouter, useSearchParams } from 'next/navigation'
import { useLocale, useTranslations } from 'next-intl'
import PlannerForm from './PlannerForm'
import RouteDiagram from './RouteDiagram'
import { fetchRoute, PlannerError, type RouteResult } from '@/lib/planner-api'
import type { MapRoute } from '@/components/map/MetroMap'

const MetroMap = dynamic(() => import('@/components/map/MetroMap'), {
  ssr: false,
  loading: () => <div className="h-full w-full animate-pulse bg-muted" />,
})

type State =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'done'; route: RouteResult; mapRoute: MapRoute }
  | { status: 'error'; code: string }

/** Outcome of the request for one from/to pair */
type Fetched = { key: string } & ({ route: RouteResult; mapRoute: MapRoute } | { error: string })

const toMapRoute = (route: RouteResult): MapRoute =>
  route.legs.map((leg) => ({ lineSlug: leg.line.slug, stationSlugs: leg.stops.map((s) => s.slug) }))

const ERROR_CODES = ['network', 'station_not_found', 'no_route', 'same_station'] as const

export default function RoutePlanner() {
  const t = useTranslations('planner')
  const locale = useLocale()
  const router = useRouter()
  const searchParams = useSearchParams()
  const from = searchParams.get('from') ?? ''
  const to = searchParams.get('to') ?? ''
  const key = from && to ? `${from}|${to}` : null
  const [fetched, setFetched] = useState<Fetched | null>(null)

  // The URL is the source of truth, so results are shareable (/ar/planner?from=x&to=y)
  useEffect(() => {
    if (!key) return
    const controller = new AbortController()
    fetchRoute(from, to, controller.signal)
      .then((route) => setFetched({ key, route, mapRoute: toMapRoute(route) }))
      .catch((err) => {
        if (err.name === 'AbortError') return
        setFetched({ key, error: err instanceof PlannerError ? err.code : 'unknown' })
      })
    return () => controller.abort()
  }, [key, from, to])

  // Results for an older from/to pair count as still loading
  const state: State = !key
    ? { status: 'idle' }
    : fetched?.key !== key
      ? { status: 'loading' }
      : 'route' in fetched
        ? { status: 'done', route: fetched.route, mapRoute: fetched.mapRoute }
        : { status: 'error', code: fetched.error }

  const route = state.status === 'done' ? state.route : null
  const mapRoute = state.status === 'done' ? state.mapRoute : null

  return (
    <div className="flex flex-col gap-6">
      <div className="rounded-2xl border border-border p-5 sm:p-6">
        {/* key: re-initialise the pickers when the URL changes (back/forward, shared links) */}
        <PlannerForm
          key={`${from}|${to}`}
          initialFrom={from}
          initialTo={to}
          onSearch={(f, t2) => router.replace(`/${locale}/planner?from=${f}&to=${t2}`, { scroll: false })}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-[24rem_1fr]">
        <section aria-live="polite" aria-busy={state.status === 'loading'}>
          {state.status === 'idle' && <p className="text-sm text-muted-foreground">{t('empty')}</p>}
          {state.status === 'loading' && (
            <div className="flex flex-col gap-3">
              <p className="sr-only">{t('loading')}</p>
              <div className="h-24 animate-pulse rounded-xl bg-muted" />
              <div className="h-72 animate-pulse rounded-xl bg-muted" />
            </div>
          )}
          {state.status === 'error' && (
            <p role="alert" className="rounded-xl border border-brand/30 bg-brand-light p-4 text-sm text-brand">
              {t(`errors.${(ERROR_CODES as readonly string[]).includes(state.code) ? state.code : 'unknown'}`)}
            </p>
          )}
          {route && <RouteDiagram route={route} />}
        </section>

        <div className="h-[50vh] min-h-80 overflow-hidden rounded-xl border border-border lg:sticky lg:top-20 lg:h-[70vh]">
          <MetroMap selectedSlug={null} route={mapRoute} onSelectLine={() => {}} locale={locale} label={t('routeMap')} />
        </div>
      </div>
    </div>
  )
}
