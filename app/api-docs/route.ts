import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

export async function GET() {
  if (process.env.NODE_ENV !== 'development') return new NextResponse('Not Found', { status: 404 })

  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1" /><title>Community Connect API Docs</title><link rel="stylesheet" href="/api-docs/assets/swagger-ui.css" /></head><body><div id="swagger-ui"></div><script src="/api-docs/assets/swagger-ui-bundle.js"></script><script src="/api-docs/assets/swagger-ui-standalone-preset.js"></script><script>window.onload=()=>window.ui=SwaggerUIBundle({url:'/api-docs/openapi.json',dom_id:'#swagger-ui',deepLinking:true,presets:[SwaggerUIBundle.presets.apis,SwaggerUIStandalonePreset],layout:'StandaloneLayout',supportedSubmitMethods:['get'],persistAuthorization:false,withCredentials:true});</script></body></html>`

  return new NextResponse(html, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } })
}
