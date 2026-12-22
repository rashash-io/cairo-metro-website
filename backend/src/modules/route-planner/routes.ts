import { Router } from 'express'
import { validateQuery } from '../../middleware/validate.js'
import { getRoute } from './controller.js'
import { RouteQuery } from './schema.js'

export const routePlannerRouter = Router()

// GET /api/v1/route?from=<slug>&to=<slug>
routePlannerRouter.get('/', validateQuery(RouteQuery), getRoute)
