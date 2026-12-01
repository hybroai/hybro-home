import path from 'node:path'
import { buildLlmsFullTxt, listDocs } from '../../lib/docs'

export const dynamic = 'force-static'

export function GET() {
  const body = buildLlmsFullTxt(listDocs(path.join(process.cwd(), 'content')))
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
}
