'use client'

// Leaflet touches `window` on import, so this module must only load in the browser:
// import it through next/dynamic with `ssr: false` (see LinesExplorer).
import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { METRO_LINES, linesAtStation } from '@/lib/metro-lines'

/** A planned trip: one entry per leg, station slugs in travel order */
export type MapRoute = { lineSlug: string; stationSlugs: string[] }[]

type Props = {
  selectedSlug: string | null
  /** When set, the network fades and this route is drawn on top */
  route?: MapRoute | null
  onSelectLine: (slug: string) => void
  locale: string
  /** Accessible label for the map region */
  label: string
}

const CAIRO_CENTER: L.LatLngTuple = [30.05, 31.27]

type StationMarker = {
  marker: L.CircleMarker
  lineSlugs: string[]
  isInterchange: boolean
  /** Colour of the first line serving the station */
  colorHex: string
}

const INTERCHANGE_STROKE = '#323232'

/** Station dot style: bigger and bolder on the selected line, faded on the others. */
function stationStyle(station: StationMarker, selectedSlug: string | null): L.CircleMarkerOptions {
  const onSelected = selectedSlug !== null && station.lineSlugs.includes(selectedSlug)
  const stroke = station.isInterchange ? INTERCHANGE_STROKE : station.colorHex
  if (onSelected) {
    return { radius: station.isInterchange ? 10 : 7, weight: 3, color: stroke, opacity: 1, fillOpacity: 1 }
  }
  if (selectedSlug) {
    return { radius: station.isInterchange ? 5 : 3, weight: 2, color: stroke, opacity: 0.3, fillOpacity: 0.3 }
  }
  return { radius: station.isInterchange ? 7 : 4, weight: station.isInterchange ? 3 : 2, color: stroke, opacity: 1, fillOpacity: 1 }
}

const STATION_COORDS = new Map(METRO_LINES.flatMap((l) => l.stations).map((s) => [s.slug, s.coords]))

export default function MetroMap({ selectedSlug, route = null, onSelectLine, locale, label }: Props) {
  const containerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<L.Map | null>(null)
  const polylinesRef = useRef(new Map<string, L.Polyline>())
  const stationsRef = useRef<StationMarker[]>([])
  const routeLayerRef = useRef<L.LayerGroup | null>(null)
  // Keep the latest callback without re-creating the map
  const onSelectRef = useRef(onSelectLine)
  useEffect(() => {
    onSelectRef.current = onSelectLine
  }, [onSelectLine])

  // Create the map, lines and stations once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return

    const map = L.map(containerRef.current, { center: CAIRO_CENTER, zoom: 12, scrollWheelZoom: false, attributionControl: false })
    mapRef.current = map

    // Required OSM credit, collapsed into a small "ⓘ" toggle (no Leaflet prefix)
    const Attribution = L.Control.extend({
      onAdd() {
        const el = L.DomUtil.create('div', 'metro-attribution leaflet-control')
        const btn = L.DomUtil.create('button', 'metro-attribution-toggle', el)
        btn.type = 'button'
        btn.textContent = 'ⓘ'
        btn.setAttribute('aria-label', locale === 'ar' ? 'حقوق الخريطة' : 'Map attribution')
        btn.setAttribute('aria-expanded', 'false')
        const text = L.DomUtil.create('span', 'metro-attribution-text', el)
        text.innerHTML = '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors'
        text.hidden = true
        L.DomEvent.disableClickPropagation(el)
        L.DomEvent.on(btn, 'click', () => {
          text.hidden = !text.hidden
          btn.setAttribute('aria-expanded', String(!text.hidden))
        })
        return el
      },
    })
    new Attribution({ position: 'bottomright' }).addTo(map)

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
    }).addTo(map)

    for (const line of METRO_LINES) {
      const polyline = L.polyline(
        line.stations.map((s) => s.coords),
        { color: line.colorHex, weight: 6, lineCap: 'round', lineJoin: 'round' },
      )
        .on('click', () => onSelectRef.current(line.slug))
        .bindTooltip(locale === 'ar' ? line.nameAr : line.nameEn, { sticky: true })
        .addTo(map)
      polylinesRef.current.set(line.slug, polyline)
    }

    // Stations: drawn once even when shared by several lines
    const seen = new Set<string>()
    for (const line of METRO_LINES) {
      for (const station of line.stations) {
        if (seen.has(station.slug)) continue
        seen.add(station.slug)
        const lineSlugs = linesAtStation(station.slug).map((l) => l.slug)
        const entry: StationMarker = {
          marker: L.circleMarker(station.coords, { fillColor: '#ffffff' }),
          lineSlugs,
          isInterchange: lineSlugs.length > 1,
          colorHex: line.colorHex,
        }
        entry.marker
          .setStyle(stationStyle(entry, null))
          .bindTooltip(locale === 'ar' ? station.nameAr : station.nameEn, { direction: 'top' })
          .addTo(map)
        stationsRef.current.push(entry)
      }
    }

    routeLayerRef.current = L.layerGroup().addTo(map)

    const lines = polylinesRef.current
    return () => {
      routeLayerRef.current = null
      map.remove()
      mapRef.current = null
      lines.clear()
      stationsRef.current = []
    }
  }, [locale])

  // Highlight the selected line and zoom to it
  useEffect(() => {
    const map = mapRef.current
    if (!map) return

    let bounds: L.LatLngBounds | null = null
    for (const [slug, polyline] of polylinesRef.current) {
      const active = !selectedSlug || slug === selectedSlug
      polyline.setStyle({ opacity: active ? 1 : 0.2, weight: slug === selectedSlug ? 8 : 6 })
      if (slug === selectedSlug) polyline.bringToFront()
      if (active) bounds = bounds ? bounds.extend(polyline.getBounds()) : polyline.getBounds()
    }
    // Restyle stations, then keep the selected line's stations drawn above its (thicker) line
    for (const station of stationsRef.current) {
      station.marker.setStyle(stationStyle(station, selectedSlug))
    }
    for (const station of stationsRef.current) {
      if (selectedSlug && station.lineSlugs.includes(selectedSlug)) station.marker.bringToFront()
    }
    if (bounds) map.flyToBounds(bounds, { padding: [32, 32], duration: 0.6 })
  }, [selectedSlug, locale])

  // Draw a planned route over the faded network
  useEffect(() => {
    const map = mapRef.current
    const layer = routeLayerRef.current
    if (!map || !layer) return
    layer.clearLayers()
    if (!route?.length) {
      // No route (any more): restore the normal network styling
      for (const [slug, polyline] of polylinesRef.current) {
        polyline.setStyle({ opacity: !selectedSlug || slug === selectedSlug ? 1 : 0.2, weight: slug === selectedSlug ? 8 : 6 })
      }
      for (const station of stationsRef.current) station.marker.setStyle(stationStyle(station, selectedSlug))
      return
    }

    for (const polyline of polylinesRef.current.values()) polyline.setStyle({ opacity: 0.15, weight: 5 })
    for (const station of stationsRef.current) station.marker.setStyle({ opacity: 0.15, fillOpacity: 0.15 })

    const bounds = L.latLngBounds([])
    route.forEach((leg, legIndex) => {
      const line = METRO_LINES.find((l) => l.slug === leg.lineSlug)
      const coords = leg.stationSlugs.map((slug) => STATION_COORDS.get(slug)).filter((c) => c !== undefined)
      if (!line || coords.length < 2) return
      L.polyline(coords, { color: line.colorHex, weight: 8, lineCap: 'round', lineJoin: 'round', interactive: false }).addTo(layer)
      leg.stationSlugs.forEach((slug, i) => {
        const point = STATION_COORDS.get(slug)
        if (!point) return
        bounds.extend(point)
        // Boarding, transfer and destination stations are larger
        const isKey = i === 0 || (legIndex === route.length - 1 && i === leg.stationSlugs.length - 1)
        const station = METRO_LINES.flatMap((l) => l.stations).find((s) => s.slug === slug)
        L.circleMarker(point, {
          radius: isKey ? 10 : 6,
          weight: 3,
          color: isKey && legIndex > 0 && i === 0 ? INTERCHANGE_STROKE : line.colorHex,
          fillColor: '#ffffff',
          fillOpacity: 1,
        })
          .bindTooltip(station ? (locale === 'ar' ? station.nameAr : station.nameEn) : slug, { direction: 'top' })
          .addTo(layer)
      })
    })
    if (bounds.isValid()) map.flyToBounds(bounds, { padding: [40, 40], duration: 0.6 })
  }, [route, selectedSlug, locale])

  return (
    // Leaflet's controls assume LTR, so keep the map itself LTR in Arabic too
    <div
      ref={containerRef}
      dir="ltr"
      role="region"
      aria-label={label}
      className="metro-map h-full w-full"
    />
  )
}
