import express from 'express'
import helmet from 'helmet'
import cors from 'cors'
import { rateLimit } from 'express-rate-limit'
import { pinoHttp } from 'pino-http'
import { config } from './lib/config.js'
import { logger } from './lib/logger.js'
import { errorHandler, notFound } from './middleware/error-handler.js'
import { healthRouter } from './modules/health/routes.js'
import { routePlannerRouter } from './modules/route-planner/routes.js'

export function createApp() {
  const app = express()

  app.disable('x-powered-by')
  app.set('trust proxy', 1) // behind Nginx in production
  app.use(helmet())
  app.use(cors({ origin: config.CORS_ORIGINS, methods: ['GET'] }))
  app.use(pinoHttp({ logger }))

  app.use('/health', healthRouter)

  const api = express.Router()
  api.use(rateLimit({ windowMs: 60_000, limit: 120, standardHeaders: 'draft-8', legacyHeaders: false }))
  api.use('/route', routePlannerRouter)
  app.use('/api/v1', api)

  app.use(notFound)
  app.use(errorHandler)
  return app
}
