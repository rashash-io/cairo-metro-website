import type { Request, Response } from 'express'
import type { RouteQuery } from './schema.js'
import { planRoute } from './service.js'

export function getRoute(_req: Request, res: Response<unknown, { query: RouteQuery }>) {
  const { from, to } = res.locals.query
  // Static network: let browsers and Nginx cache results briefly
  res.set('Cache-Control', 'public, max-age=300')
  res.json(planRoute(from, to))
}
