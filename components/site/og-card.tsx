import fs from 'node:fs'
import path from 'node:path'
import { ImageResponse } from 'next/og'
import { OG_IMAGE_SIZE } from '../../lib/seo'

// Title lines are set by hand to match the line breaks of the page headings.
type Card = { eyebrow: string; title: string[]; subtitle: string }

export const HYBRO_CARD: Card = {
  eyebrow: 'Open source · A2A · MCP',
  title: ['The Interoperability Engine', 'for AI Agents'],
  subtitle: 'Connect any agent. Let them work together. Stay in charge of what matters.',
}

export const ADAPTER_CARD: Card = {
  eyebrow: 'A2A Adapter · Open source · Python',
  title: ['Turn any agent into', 'an A2A agent'],
  subtitle: 'Claude Code, Codex, LangGraph, CrewAI, n8n or your own code, with one command or a few lines of Python.',
}

/** The 1200x630 share image: the Hybro mark, an eyebrow, a headline and a subline on the site's dark background. */
export function ogCard({ eyebrow, title, subtitle }: Card) {
  const mark = `data:image/png;base64,${fs.readFileSync(path.join(process.cwd(), 'public', 'logo-mark.png')).toString('base64')}`
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '72px 80px',
          background: 'radial-gradient(ellipse 70% 60% at 85% 0%, rgba(58,130,225,0.28), transparent 70%), #0a0b0d', color: '#e3e6eb',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- rendered by Satori, not the browser */}
          <img src={mark} width={64} height={64} alt="" style={{ borderRadius: 13 }} />
          <div style={{ display: 'flex', fontSize: 40 }}>
            <span style={{ color: 'hsl(180 100% 60%)' }}>HY</span>
            <span style={{ color: 'hsl(270 80% 70%)' }}>BRO</span>
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          <div style={{ fontSize: 24, letterSpacing: 4, textTransform: 'uppercase', color: '#3dbfcf' }}>{eyebrow}</div>
          <div style={{ display: 'flex', flexDirection: 'column', fontSize: 72, lineHeight: 1.08 }}>
            {title.map((line) => <span key={line}>{line}</span>)}
          </div>
          <div style={{ fontSize: 30, color: '#a8aeb8' }}>{subtitle}</div>
        </div>
      </div>
    ),
    OG_IMAGE_SIZE,
  )
}
