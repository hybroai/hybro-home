import { ADAPTER_CARD, ogCard } from '../../../components/site/og-card'

// Not under /a2a-adapter/: next.config.mjs redirects every path below it to the docs.
export const dynamic = 'force-static'

export function GET() {
  return ogCard(ADAPTER_CARD)
}
