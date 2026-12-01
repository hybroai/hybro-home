import path from 'node:path'
import { buildLlmsTxt, listDocs } from '../../lib/docs'

export const dynamic = 'force-static'

export function GET() {
  const body = buildLlmsTxt(listDocs(path.join(process.cwd(), 'content')))
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
}
