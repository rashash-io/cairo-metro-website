import { METRO_LINES, type MetroLine, type Station } from '../../data/network.js'
import { fareFor } from '../../data/fares.js'
import { HttpError } from '../../lib/http-error.js'
import { buildGraph, parseNodeId, type Graph } from './graph.js'
import { shortestPath } from './dijkstra.js'

type StationDto = Pick<Station, 'slug' | 'nameEn' | 'nameAr'>
type LineDto = Pick<MetroLine, 'slug' | 'number' | 'colorHex' | 'nameEn' | 'nameAr'>

export type RouteLeg = {
  line: LineDto
  /** End-of-line station in the direction of travel (what the platform signs show) */
  direction: StationDto
  boardAt: StationDto
  alightAt: StationDto
  /** Every station on the leg, boarding and alighting stations included */
  stops: StationDto[]
  stopCount: number
}

export type RouteResult = {
  from: StationDto
  to: StationDto
  legs: RouteLeg[]
  transfers: { station: StationDto; fromLine: LineDto; toLine: LineDto }[]
  totalStops: number
  estimatedMinutes: number
  fare: { priceEgp: number; band: number; currency: 'EGP' }
  /** Station positions and times are placeholders until Phase 2 data is seeded */
  approximate: true
}

const station = (s: Station): StationDto => ({ slug: s.slug, nameEn: s.nameEn, nameAr: s.nameAr })
const line = (l: MetroLine): LineDto => ({
  slug: l.slug,
  number: l.number,
  colorHex: l.colorHex,
  nameEn: l.nameEn,
  nameAr: l.nameAr,
})

// Built once at startup; the network is static. Rebuild when alerts can close stations (Phase 5).
let graph: Graph = buildGraph(METRO_LINES)

export function loadGraph(): { stations: number; lines: number } {
  graph = buildGraph(METRO_LINES)
  return { stations: graph.stations.size, lines: graph.lines.size }
}

export function planRoute(fromSlug: string, toSlug: string): RouteResult {
  const from = graph.stations.get(fromSlug)
  const to = graph.stations.get(toSlug)
  if (!from) throw new HttpError(404, 'station_not_found', `Unknown station: ${fromSlug}`)
  if (!to) throw new HttpError(404, 'station_not_found', `Unknown station: ${toSlug}`)
  if (from.slug === to.slug) throw new HttpError(400, 'same_station', 'Origin and destination are the same station')

  const path = shortestPath(graph, graph.nodesByStation.get(from.slug) ?? [], graph.nodesByStation.get(to.slug) ?? [])
  if (!path) throw new HttpError(404, 'no_route', 'No route between these stations')

  // Split the node path into one leg per line
  const legs: RouteLeg[] = []
  let legNodes: { stationSlug: string; lineSlug: string }[] = []
  const flush = () => {
    const first = legNodes[0]
    const last = legNodes[legNodes.length - 1]
    if (!first || !last || legNodes.length < 2) return
    const metroLine = graph.lines.get(first.lineSlug)!
    const firstIndex = metroLine.stations.findIndex((s) => s.slug === first.stationSlug)
    const lastIndex = metroLine.stations.findIndex((s) => s.slug === last.stationSlug)
    const terminus = lastIndex > firstIndex ? metroLine.stations[metroLine.stations.length - 1]! : metroLine.stations[0]!
    legs.push({
      line: line(metroLine),
      direction: station(terminus),
      boardAt: station(graph.stations.get(first.stationSlug)!),
      alightAt: station(graph.stations.get(last.stationSlug)!),
      stops: legNodes.map((n) => station(graph.stations.get(n.stationSlug)!)),
      stopCount: legNodes.length - 1,
    })
  }
  for (const id of path.nodes) {
    const node = parseNodeId(id)
    const previous = legNodes[legNodes.length - 1]
    if (previous && previous.lineSlug !== node.lineSlug) {
      flush()
      legNodes = []
    }
    legNodes.push(node)
  }
  flush()

  const transfers = legs.slice(1).map((leg, i) => ({
    station: leg.boardAt,
    fromLine: legs[i]!.line,
    toLine: leg.line,
  }))
  const totalStops = legs.reduce((sum, leg) => sum + leg.stopCount, 0)

  return {
    from: station(from),
    to: station(to),
    legs,
    transfers,
    totalStops,
    estimatedMinutes: Math.ceil(path.totalSec / 60),
    fare: { ...fareFor(totalStops), currency: 'EGP' },
    approximate: true,
  }
}
