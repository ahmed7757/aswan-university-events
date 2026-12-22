/**
 * Small logger usable from server and client components.
 *
 * Accepts only a scope, a message and optionally an error. Never pass
 * secrets, session data, request bodies, passwords or personal data.
 */
export interface SerializedError {
  name: string
  message: string
  stack?: string
}

export function serializeError(error: unknown): SerializedError {
  if (error instanceof Error) {
    return { name: error.name, message: error.message, stack: error.stack }
  }
  return { name: 'UnknownError', message: String(error) }
}

function log(level: 'info' | 'warn' | 'error', scope: string, message: string, error?: unknown) {
  const line = `[${scope}] ${message}`
  const write = level === 'error' ? console.error : level === 'warn' ? console.warn : console.info
  if (error === undefined) {
    write(line)
  } else {
    write(line, serializeError(error))
  }
}

export const logger = {
  info: (scope: string, message: string) => log('info', scope, message),
  warn: (scope: string, message: string, error?: unknown) => log('warn', scope, message, error),
  error: (scope: string, message: string, error?: unknown) => log('error', scope, message, error),
}
