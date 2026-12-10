export function isNextPrerenderInterruption(error: unknown): boolean {
  if (typeof error !== 'object' || error === null) {
    return false
  }

  if ('digest' in error && error.digest === 'NEXT_PRERENDER_INTERRUPTED') {
    return true
  }

  return 'message' in error
    && typeof error.message === 'string'
    && error.message.includes('bail out of prerendering')
}
