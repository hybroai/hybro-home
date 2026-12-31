'use client'

import { type CSSProperties, type ReactNode, useRef } from 'react'
import { DEMO_COMMAND, DEMO_LOG, DEMO_STATIC_TICK, demoFrame } from '../../lib/adapter-demo'
import { useTick } from './use-tick'

const STATES = {
  submitted: { label: '○ submitted', color: 'var(--faint)' },
  working: { label: '◐ working', color: 'var(--cyan)' },
  completed: { label: '✓ completed', color: 'var(--green)' },
}
const ARROW_COLORS = { '←': 'var(--cyan)', '·': 'var(--faint)', '→': 'var(--green)' }

const faint: CSSProperties = { color: 'var(--faint)' }
const shown = (on: boolean): CSSProperties => ({ opacity: on ? 1 : 0 })

const Title = ({ children }: { children: ReactNode }) => <div className="term-title">{children}</div>
const Url = ({ children }: { children: ReactNode }) => <span className="term-url">{children}</span>
const Row = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="term-row"><span style={faint}>{label}</span><span>{children}</span></div>
)

/** A looping terminal: the adapter starts Claude Code, then two requests come in and are answered. */
export function AdapterTerminal() {
  const ref = useRef<HTMLDivElement>(null)
  const { t } = useTick(ref, { intervalMs: 100, staticTick: DEMO_STATIC_TICK })
  const frame = demoFrame(t)

  return (
    <div
      ref={ref}
      role="img"
      aria-label={`A terminal runs ${DEMO_COMMAND}. The adapter shows the agent's addresses, then two requests come in and Claude Code answers each one.`}
      className="term"
    >
      <div className="term-head"><i /><i /><i /></div>
      <div className="mono term-body">
        <div>
          <span style={{ color: 'var(--cyan)' }}>$ </span>
          <span style={{ color: '#f2f4f7' }}>{DEMO_COMMAND.slice(0, Math.round(frame.typed * DEMO_COMMAND.length))}</span>
        </div>
        <div className="term-card term-part" style={shown(frame.card)}>
          <div className="term-card-top">
            <div style={{ flexShrink: 0 }}>
              <pre className="mono term-logo">{'▄▀█ ▀█ ▄▀█\n█▀█ █▄ █▀█'}</pre>
              <div style={faint}>adapter</div>
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '0 16px' }}>
                <span style={{ fontWeight: 700, color: '#f2f4f7' }}>Claude Code (my-app)</span>
                <span style={{ color: 'var(--green)' }}>● ready</span>
              </div>
              <div style={faint}>Claude Code agent working in my-app</div>
              <div style={faint}>v0.5.0 · A2A protocol 1.0 (0.3 compat)</div>
            </div>
          </div>
          <div className="term-card-main">
            <Title>ENDPOINTS</Title>
            <Row label="card"><Url>http://127.0.0.1:9010/.well-known/agent-card.json</Url></Row>
            <Row label="json-rpc"><Url>http://127.0.0.1:9010/</Url></Row>
            <Row label="rest"><Url>http://127.0.0.1:9010/</Url><span style={faint}> · 0.3 clients: /v1</span></Row>
            <Title>CAPABILITIES</Title>
            <div><span style={{ color: 'var(--green)' }}>✓</span> streaming &nbsp; <span style={faint}>✗</span> push notifications</div>
            <Row label="skills">Claude Code (my-app)</Row>
            <Title>BACKEND</Title>
            <Row label="command"><span style={{ color: '#e3c05a' }}>claude</span></Row>
            <Row label="cwd">/Users/you/my-app</Row>
            <Row label="timeout">600s</Row>
          </div>
          <span className="term-stop">ctrl+c to stop</span>
        </div>
        <div className="term-part" style={{ ...faint, ...shown(frame.waiting) }}>waiting for requests…</div>
        <div className="term-log term-part" style={shown(frame.rows > 0)}>
          <div className="term-log-title">ACTIVITY</div>
          <div className="term-log-row term-log-head"><span>TIME</span><span>OPERATION</span><span>STATE</span><span className="term-log-elapsed">ELAPSED</span><span>DETAIL</span></div>
          {DEMO_LOG.map((row, i) => (
            <div key={row.at} className="term-log-row term-part" style={shown(i < frame.rows)}>
              <span className="term-log-time">{row.time}</span>
              <span style={{ color: '#f2f4f7' }}><span style={{ color: ARROW_COLORS[row.arrow] }}>{row.arrow}</span> {row.operation}</span>
              <span style={{ color: row.state && STATES[row.state].color }}>{row.state && STATES[row.state].label}</span>
              <span className="term-log-elapsed">{row.elapsed}</span>
              <span className="term-log-detail" style={row.state ? undefined : faint}>{row.detail}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
