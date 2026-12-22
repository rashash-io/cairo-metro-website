import type { Graph, NodeId } from './graph.js'

export type ShortestPath = { nodes: NodeId[]; totalSec: number }

/**
 * Dijkstra from any of `sources` to the first of `targets` reached.
 * Multiple sources/targets let the trip start or end on any line at an interchange.
 * The graph has ~100 nodes, so a linear scan for the next node is fast enough
 * (microseconds) and simpler than a heap.
 */
export function shortestPath(graph: Graph, sources: NodeId[], targets: NodeId[]): ShortestPath | null {
  const dist = new Map<NodeId, number>()
  const prev = new Map<NodeId, NodeId>()
  const done = new Set<NodeId>()
  const targetSet = new Set(targets)
  for (const s of sources) dist.set(s, 0)

  while (true) {
    let current: NodeId | undefined
    let best = Infinity
    for (const [node, d] of dist) {
      if (!done.has(node) && d < best) {
        best = d
        current = node
      }
    }
    if (current === undefined) return null
    if (targetSet.has(current)) {
      const nodes = [current]
      for (let n = prev.get(current); n !== undefined; n = prev.get(n)) nodes.unshift(n)
      return { nodes, totalSec: best }
    }
    done.add(current)
    for (const edge of graph.edges.get(current) ?? []) {
      const candidate = best + edge.weightSec
      if (candidate < (dist.get(edge.to) ?? Infinity)) {
        dist.set(edge.to, candidate)
        prev.set(edge.to, current)
      }
    }
  }
}
