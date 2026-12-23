/**
 * Client for job applications: POST /api/v1/jobs/:slug/apply (PLAN.md section 6).
 * The backend does not serve this route yet (Phase 5), so it answers 404 `not_found`
 * and the form tells the applicant that online applications aren't available yet.
 */

import { API_URL } from './api'

export const CV_MAX_BYTES = 5 * 1024 * 1024
export const CV_EXTENSIONS = ['pdf', 'doc', 'docx'] as const
export const CV_ACCEPT = [
  '.pdf',
  '.doc',
  '.docx',
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
].join(',')
export const COVER_LETTER_MAX = 2000

export type ApplicationInput = {
  fullName: string
  email: string
  phone: string
  coverLetter: string
  cv: File
  locale: string
}

export class ApplicationError extends Error {
  constructor(public readonly code: string, message: string) {
    super(message)
  }
}

export async function submitApplication(jobSlug: string, input: ApplicationInput): Promise<void> {
  const body = new FormData()
  body.set('fullName', input.fullName)
  body.set('email', input.email)
  body.set('phone', input.phone)
  body.set('coverLetter', input.coverLetter)
  body.set('consent', 'true')
  body.set('locale', input.locale)
  body.set('cv', input.cv)

  let res: Response
  try {
    res = await fetch(`${API_URL}/api/v1/jobs/${encodeURIComponent(jobSlug)}/apply`, { method: 'POST', body })
  } catch {
    throw new ApplicationError('network', 'Could not reach the server')
  }
  if (res.ok) return

  // express-rate-limit answers 429 with a plain-text body
  if (res.status === 429) throw new ApplicationError('rate_limited', 'Too many requests')
  const data = await res.json().catch(() => null)
  throw new ApplicationError(data?.error?.code ?? 'unknown', data?.error?.message ?? res.statusText)
}
