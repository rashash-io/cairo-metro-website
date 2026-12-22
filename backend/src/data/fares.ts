/**
 * Fare bands by number of stations travelled (rider type: standard single ticket).
 *
 * PLACEHOLDER: based on the publicly announced Cairo Metro fares (EGP) as last known;
 * confirm against the official fare table and seed `fare_bands` in Phase 2.
 */
export type FareBand = { maxStations: number; priceEgp: number }

export const FARE_BANDS: FareBand[] = [
  { maxStations: 9, priceEgp: 8 },
  { maxStations: 16, priceEgp: 10 },
  { maxStations: 23, priceEgp: 15 },
  { maxStations: Infinity, priceEgp: 20 },
]

export function fareFor(stationsTravelled: number): { priceEgp: number; band: number } {
  const index = FARE_BANDS.findIndex((b) => stationsTravelled <= b.maxStations)
  const band = FARE_BANDS[index] ?? FARE_BANDS[FARE_BANDS.length - 1]!
  return { priceEgp: band.priceEgp, band: index + 1 }
}
