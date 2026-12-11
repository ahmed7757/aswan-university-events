import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { NextResponse } from 'next/server'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const assets = new Map([
  ['swagger-ui.css', 'text/css; charset=utf-8'],
  ['swagger-ui-bundle.js', 'application/javascript; charset=utf-8'],
  ['swagger-ui-standalone-preset.js', 'application/javascript; charset=utf-8'],
])

export async function GET(_request: Request, { params }: { params: Promise<{ asset: string }> }) {
  if (process.env.NODE_ENV !== 'development') return new NextResponse('Not Found', { status: 404 })
  const { asset } = await params
  const contentType = assets.get(asset)
  if (!contentType) return new NextResponse('Not Found', { status: 404 })

  try {
    const file = await readFile(path.join(process.cwd(), 'node_modules', 'swagger-ui-dist', asset))
    return new NextResponse(file, { headers: { 'Content-Type': contentType, 'Cache-Control': 'no-store' } })
  } catch {
    return new NextResponse('Not Found', { status: 404 })
  }
}
