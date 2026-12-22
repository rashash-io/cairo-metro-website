import { z } from 'zod'

const slug = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9-]{1,64}$/, 'Must be a station slug')

export const RouteQuery = z.object({ from: slug, to: slug })
export type RouteQuery = z.infer<typeof RouteQuery>
