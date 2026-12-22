import type { RequestHandler } from 'express'
import type { z } from 'zod'

/**
 * Validates `req.query` against a Zod schema and stores the parsed result in
 * `res.locals.query`, so controllers get typed, coerced values.
 * (Express 5 makes `req.query` read-only, so it is not overwritten.)
 */
export function validateQuery<T extends z.ZodType>(schema: T): RequestHandler {
  return (req, res, next) => {
    const result = schema.safeParse(req.query)
    if (!result.success) {
      res.status(400).json({
        error: {
          code: 'invalid_request',
          message: 'Invalid query parameters',
          issues: result.error.issues.map((i) => ({ path: i.path.join('.'), message: i.message })),
        },
      })
      return
    }
    res.locals.query = result.data
    next()
  }
}
