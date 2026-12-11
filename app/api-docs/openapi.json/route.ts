import { NextResponse } from 'next/server'
import { openApiSpec } from '@/server/openapi/spec'

export const dynamic = 'force-dynamic'

export async function GET() {
  if (process.env.NODE_ENV !== 'development') return new NextResponse('Not Found', { status: 404 })
  return NextResponse.json(openApiSpec, { headers: { 'Cache-Control': 'no-store' } })
}
