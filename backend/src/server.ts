import { createApp } from './app.js'
import { config } from './lib/config.js'
import { logger } from './lib/logger.js'
import { loadGraph } from './modules/route-planner/service.js'

const network = loadGraph()
logger.info(network, 'Route graph loaded')

createApp().listen(config.PORT, () => {
  logger.info(`API listening on http://localhost:${config.PORT}`)
})
