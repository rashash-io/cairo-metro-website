import type { MetroLine, Station } from '../../data/network.js'

/**
 * Network graph for route finding (see PLAN.md §5).
 * Nodes are (station, line) pairs, so an interchange has one node per line.
 * Edges: consecutive stations on a line (both directions, weight = travel time) and
 * transfers between a station's line nodes (weight = transfer penalty).
 */

export type NodeId = string // `${stationSlug}@${lineSlug}`

export type Edge = { to: NodeId; weightSec: number; kind: 'ride' | 'transfer' }

export type Graph = {
  edges: Map<NodeId, Edge[]>
  /** Node ids for every line serving a station */
  nodesByStation: Map<string, NodeId[]>
  stations: Map<string, Station>
  lines: Map<string, MetroLine>
}

/** Walk between platforms plus average wait for the next train. */
export const TRANSFER_PENALTY_SEC = 5 * 60

// PLACEHOLDER timing until official travel times are seeded (line_stations.travel_time_to_next_sec)
const AVG_SPEED_KMH = 36
const DWELL_SEC = 30
const MIN_SEGMENT_SEC = 60

export const nodeId = (stationSlug: string, lineSlug: string): NodeId => `${stationSlug}@${lineSlug}`

export function parseNodeId(id: NodeId): { stationSlug: string; lineSlug: string } {
  const [stationSlug = '', lineSlug = ''] = id.split('@')
  return { stationSlug, lineSlug }
}

function distanceKm([lat1, lng1]: [number, number], [lat2, lng2]: [number, number]): number {
  const rad = Math.PI / 180
  const dLat = (lat2 - lat1) * rad
  const dLng = (lng2 - lng1) * rad
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(dLng / 2) ** 2
  return 6371 * 2 * Math.asin(Math.sqrt(a))
}

export function segmentTimeSec(a: Station, b: Station): number {
  const rideSec = (distanceKm(a.coords, b.coords) / AVG_SPEED_KMH) * 3600
  return Math.max(MIN_SEGMENT_SEC, Math.round(rideSec + DWELL_SEC))
}

export function buildGraph(lines: MetroLine[], closedStations: ReadonlySet<string> = new Set()): Graph {
  const edges = new Map<NodeId, Edge[]>()
  const nodesByStation = new Map<string, NodeId[]>()
  const stations = new Map<string, Station>()
  const addEdge = (from: NodeId, edge: Edge) => {
    const list = edges.get(from)
    if (list) list.push(edge)
    else edges.set(from, [edge])
  }

  for (const line of lines) {
    line.stations.forEach((station, i) => {
      stations.set(station.slug, station)
      if (closedStations.has(station.slug)) return
      const id = nodeId(station.slug, line.slug)
      if (!edges.has(id)) edges.set(id, [])
      nodesByStation.set(station.slug, [...(nodesByStation.get(station.slug) ?? []), id])

      const next = line.stations[i + 1]
      if (next && !closedStations.has(next.slug)) {
        const weightSec = segmentTimeSec(station, next)
        const nextId = nodeId(next.slug, line.slug)
        addEdge(id, { to: nextId, weightSec, kind: 'ride' })
        addEdge(nextId, { to: id, weightSec, kind: 'ride' })
      }
    })
  }

  // Transfers between every pair of lines at an interchange
  for (const ids of nodesByStation.values()) {
    for (const a of ids) {
      for (const b of ids) {
        if (a !== b) addEdge(a, { to: b, weightSec: TRANSFER_PENALTY_SEC, kind: 'transfer' })
      }
    }
  }

  return { edges, nodesByStation, stations, lines: new Map(lines.map((l) => [l.slug, l])) }
}
