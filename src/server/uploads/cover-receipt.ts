import 'server-only'
import { createHmac, timingSafeEqual } from 'node:crypto'
import { getServerEnv } from '@/lib/env'

export const COVER_RECEIPT_PURPOSE = 'event-cover'
export const COVER_RECEIPT_TTL_SECONDS = 10 * 60

type CoverReceiptPayload = {
  url: string
  publicId: string
  userId: string
  facultyId: string
  expiresAt: number
  purpose: typeof COVER_RECEIPT_PURPOSE
}

function getReceiptSecret() {
  return getServerEnv().COVER_RECEIPT_SECRET ?? null
}

export function isCoverReceiptConfigured() {
  return getReceiptSecret() !== null
}

function sign(value: string, secret: string) {
  return createHmac('sha256', secret).update(value).digest('base64url')
}

export function createCoverReceipt(input: Omit<CoverReceiptPayload, 'expiresAt' | 'purpose'>) {
  const secret = getReceiptSecret()

  if (!secret) {
    return null
  }

  const payload: CoverReceiptPayload = {
    ...input,
    expiresAt: Math.floor(Date.now() / 1000) + COVER_RECEIPT_TTL_SECONDS,
    purpose: COVER_RECEIPT_PURPOSE,
  }
  const encodedPayload = Buffer.from(JSON.stringify(payload)).toString('base64url')
  return `${encodedPayload}.${sign(encodedPayload, secret)}`
}

export function verifyCoverReceipt(receipt: string) {
  const secret = getReceiptSecret()
  const [encodedPayload, providedSignature, ...extraParts] = receipt.split('.')

  if (!secret || !encodedPayload || !providedSignature || extraParts.length > 0) {
    return null
  }

  const expectedSignature = sign(encodedPayload, secret)
  const provided = Buffer.from(providedSignature)
  const expected = Buffer.from(expectedSignature)

  if (provided.length !== expected.length || !timingSafeEqual(provided, expected)) {
    return null
  }

  try {
    const payload = JSON.parse(Buffer.from(encodedPayload, 'base64url').toString('utf8')) as Partial<CoverReceiptPayload>

    if (
      typeof payload.url !== 'string' ||
      !payload.url.startsWith('https://') ||
      typeof payload.publicId !== 'string' ||
      typeof payload.userId !== 'string' ||
      typeof payload.facultyId !== 'string' ||
      typeof payload.expiresAt !== 'number' ||
      payload.purpose !== COVER_RECEIPT_PURPOSE ||
      payload.expiresAt <= Math.floor(Date.now() / 1000)
    ) {
      return null
    }

    return payload as CoverReceiptPayload
  } catch {
    return null
  }
}
