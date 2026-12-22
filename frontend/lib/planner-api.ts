/**
 * Client for the backend route planner (backend/src/modules/route-planner).
 * Types mirror the API response; move them to packages/shared with the monorepo setup.
 */

export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000'

export type StationDto = { slug: string; nameEn: string; nameAr: string }
export type LineDto = { slug: string; number: number; colorHex: string; nameEn: string; nameAr: string }

export type RouteLeg = {
  line: LineDto
  direction: StationDto
  boardAt: StationDto
  alightAt: StationDto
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
  approximate: boolean
}

export class PlannerError extends Error {
  constructor(public readonly code: string, message: string) {
    super(message)
  }
}

export async function fetchRoute(from: string, to: string, signal?: AbortSignal): Promise<RouteResult> {
  const url = `${API_URL}/api/v1/route?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`
  let res: Response
  try {
    res = await fetch(url, { signal })
  } catch (err) {
    if ((err as Error).name === 'AbortError') throw err
    throw new PlannerError('network', 'Could not reach the route planner')
  }
  const body = await res.json().catch(() => null)
  if (!res.ok) throw new PlannerError(body?.error?.code ?? 'unknown', body?.error?.message ?? res.statusText)
  return body as RouteResult
}
