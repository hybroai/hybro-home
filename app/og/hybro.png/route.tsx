import { HYBRO_CARD, ogCard } from '../../../components/site/og-card'

export const dynamic = 'force-static'

export function GET() {
  return ogCard(HYBRO_CARD)
}
