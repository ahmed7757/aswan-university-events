import 'server-only'
import { logger } from '@/lib/logger'

import { NextResponse } from 'next/server'
import { z } from 'zod'
import { AuthError } from '@/server/auth/actor'
import { isNextPrerenderInterruption } from '@/lib/next-utils'

/**
 * Shared error handling for admin route handlers.
 *
 * This only centralises how a thrown error is turned into a response; it does
 * not perform any authorization itself. Handlers keep calling `requireActor`
 * (and any faculty/status checks) exactly where they did before, so role,
 * faculty, activity, and event-status decisions and their ordering are
 * unchanged.
 *
 * Per-handler differences are preserved through the options: response
 * headers, the validation message and empty-path field name, whether a
 * Next.js prerender interruption is rethrown, and the code/message/status
 * used for unexpected errors (e.g. cover upload reports 502 UPLOAD_FAILED
 * instead of 500 INTERNAL_SERVER_ERROR).
 */
export interface AdminRouteErrorOptions {
  /** Headers sent with every error response, if the handler used any. */
  headers?: Record<string, string>
  /** logger message for unexpected errors, e.g. 'Error fetching stats:'. */
  logMessage: string
  /** Response for errors that are neither AuthError nor ZodError. */
  unexpected: {
    code: string
    message: string
    status: number
  }
  /**
   * Validation response for ZodError. Omit for handlers that never validated
   * input with Zod, so a ZodError there still falls through to `unexpected`
   * exactly as before.
   */
  validation?: {
    message: string
    /** Field name used when an issue path is empty (review routes: 'reviewNote'). */
    fallbackField?: string
  }
  /**
   * Rethrow Next.js prerender interruptions instead of responding. Only the
   * admin events list/create handlers did this, after the AuthError check
   * and before the ZodError check; that ordering is preserved.
   */
  rethrowPrerenderInterruption?: boolean
}

export function adminErrorResponse(
  code: string,
  message: string,
  status: number,
  headers?: Record<string, string>,
  fields?: Record<string, string>,
) {
  return NextResponse.json(
    { error: fields ? { code, message, fields } : { code, message } },
    headers ? { status, headers } : { status },
  )
}

export function handleAdminRouteError(
  error: unknown,
  options: AdminRouteErrorOptions,
): NextResponse {
  if (error instanceof AuthError) {
    return adminErrorResponse(
      error.status === 401 ? 'UNAUTHORIZED' : 'FORBIDDEN',
      error.message,
      error.status,
      options.headers,
    )
  }

  if (options.rethrowPrerenderInterruption && isNextPrerenderInterruption(error)) {
    throw error
  }

  if (options.validation && error instanceof z.ZodError) {
    const fields = error.issues.reduce<Record<string, string>>((acc, issue) => {
      acc[issue.path.join('.') || options.validation?.fallbackField || ''] = issue.message
      return acc
    }, {})
    return adminErrorResponse(
      'VALIDATION_ERROR',
      options.validation.message,
      400,
      options.headers,
      fields,
    )
  }

  logger.error('admin-route', options.logMessage, error)
  return adminErrorResponse(
    options.unexpected.code,
    options.unexpected.message,
    options.unexpected.status,
    options.headers,
  )
}
