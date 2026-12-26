'use client'

import Link from 'next/link'
import { type ReactNode, useRef } from 'react'
import { type LogoName, FrameworkLogo } from '../agent-mark'
import { AVATAR } from '../avatars'
import { Avatar } from '../chrome'
import { Mention } from '../mention'
import { useTick } from '../use-tick'
import { AGENTS, MUTED, type Status, getApprovals } from './console-data'
import { Icon, MessageDots, StatusLabel } from './console-ui'
import { GroupMap } from './group-map'

// With reduced motion every demo shows this tick: answers written, a session
// waiting, and the approval card asking.
const STATIC_TICK = 199

const ANSWER = 'Day 1: Waikiki and Diamond Head at sunrise.\nDay 3: North Shore moves to Wednesday, rain on Thursday.'

function FeatureCard({ title, text, children }: { title: string; text: string; children: ReactNode }) {
  return (
    <div className="home-card feature-card">
      <h3>{title}</h3>
      <p className="home-card-text" style={{ marginBottom: 22 }}>{text}</p>
      {children}
    </div>
  )
}

/** Two agents work in parallel, then the combined answer types in. */
function RoomDemo() {
  const ref = useRef<HTMLDivElement>(null)
  const { t } = useTick(ref, { staticTick: STATIC_TICK })
  const aT = t % 200
  const rows = [
    { name: 'Weather Agent', img: AVATAR.weather, end: 50 },
    { name: 'Travel Planner Agent', img: AVATAR.travel, end: 80 },
  ]
  return (
    <div ref={ref} className="feature-demo" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ background: '#1E2127', border: '1px solid #2A2E35', borderRadius: 10, padding: '8px 12px' }}>
        <Mention name="Weather Agent" img={AVATAR.weather} />{' '}
        <Mention name="Travel Planner Agent" img={AVATAR.travel} /> Plan a 7-day Oahu trip for four
      </div>
      {rows.map((row) => {
        const working = aT < row.end
        return (
          <div key={row.name} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ position: 'relative', width: 24, height: 24 }}>
              <Avatar src={row.img} size={24} radius={12} />
              {working && <span className="working-ring" />}
            </span>
            <span style={{ flex: 1 }}>{row.name}</span>
            <span style={{ fontSize: 12, color: working ? '#3DBFCF' : '#4ADE80' }}>{working ? 'Running' : 'Completed'}</span>
          </div>
        )
      })}
      <div style={{ minHeight: 60, color: '#C9CDD4', whiteSpace: 'pre-line' }}>{ANSWER.slice(0, Math.max(0, (aT - 90) * 3))}</div>
    </div>
  )
}

/** The Sessions list, where one session turns into "Needs approval". */
function SessionsDemo() {
  const ref = useRef<HTMLDivElement>(null)
  const { t } = useTick(ref, { staticTick: STATIC_TICK })
  const held = t % 140 >= 40
  const rows: { title: string; client: string; status: Status; messages: Status[] }[] = [
    { title: 'Release checkout v2.8.1', client: 'GitHub Actions', status: held ? 'approval' : 'running', messages: held ? ['completed', 'completed', 'completed', 'approval'] : ['completed', 'completed', 'running'] },
    { title: 'Fix the login redirect loop', client: 'Claude Code', status: 'running', messages: ['completed', 'completed', 'running'] },
    { title: 'Review pull request 482', client: 'Codex', status: 'completed', messages: ['completed', 'completed'] },
    { title: 'Sync billing records', client: 'Billing worker', status: 'failed', messages: ['completed', 'failed'] },
    { title: 'Write the onboarding guide', client: 'Claude Code', status: 'client', messages: ['completed', 'client'] },
  ]
  return (
    <div ref={ref} className="feature-demo cx" style={{ overflow: 'hidden', background: '#111317' }}>
      <div className="cx-demo-head" style={{ borderBottom: 0 }}>
        <span className="cx-title cx-title-sm">Sessions</span>
        <span style={{ fontSize: 12, color: MUTED }}>Sort: Last activity</span>
      </div>
      {rows.map((row) => (
        <div key={row.title} className="cx-demo-row" style={{ background: row.status === 'approval' ? 'rgba(227,162,59,0.07)' : 'transparent' }}>
          <span className="cx-demo-title">
            <span className="cx-ellipsis" style={{ color: '#F2F4F7' }}>{row.title}</span>
            <span style={{ fontSize: 11.5, color: MUTED }}>{row.client}</span>
          </span>
          <StatusLabel status={row.status} />
          <span className="hide-sm"><MessageDots statuses={row.messages} /></span>
        </div>
      ))}
    </div>
  )
}

/** A held message waits in Notifications; the person approves and Deploy Agent runs. */
// The held deploy message, as the console's Sessions and Notifications show it.
const HELD = getApprovals({ decisions: {}, answered: false })[0]

function ApprovalDemo() {
  const ref = useRef<HTMLDivElement>(null)
  const { t } = useTick(ref, { staticTick: STATIC_TICK })
  const cT = t % 180
  const pressing = cT >= 60 && cT < 80
  const approved = cT >= 80
  const finished = cT >= 130
  return (
    <div ref={ref} className="feature-demo cx" style={{ overflow: 'hidden', background: '#111317' }}>
      <div className="cx-demo-head">
        <span style={{ fontWeight: 500, color: '#F2F4F7' }}>Notifications</span>
        <span className="cx-count">{approved ? 2 : 3}</span>
      </div>
      <div style={{ padding: '14px 16px 18px', display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div className="cx-section">Approvals</div>
        <div className="cx-card cx-stack">
          <div className="cx-row-between"><span style={{ fontWeight: 500, color: '#F2F4F7' }}>{HELD.title}</span><span className="cx-small">{HELD.client} · {HELD.ago}</span></div>
          {approved ? (
            <>
              <span className="cx-st" style={{ color: MUTED }}><Icon d="M20 6 9 17l-5-5" size={13} />You approved this message</span>
              <span className="cx-who">
                <Avatar src={AGENTS.deploy.img} size={18} radius={5} />
                <StatusLabel status={finished ? 'completed' : 'running'} note={finished ? 'Deployed checkout v2.8.1 to production' : 'Deploy Agent is working…'} />
              </span>
            </>
          ) : (
            <>
              <div className="cx-who" style={{ color: '#E3A23B' }}><Avatar src={AGENTS.deploy.img} size={18} radius={5} />Send this message to Deploy Agent?</div>
              <div className="cx-quote">{HELD.messages[HELD.messages.length - 1].text}</div>
              <div className="cx-actions">
                <span className="cx-refuse">Refuse</span>
                <span className="cx-pri" style={pressing ? { background: '#7AD6E1', boxShadow: '0 0 0 4px rgba(61,191,207,0.3)' } : undefined}>Approve</span>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

const FLOW_LOGOS: LogoName[] = ['claude', 'codex', 'langgraph', 'crewai', 'n8n']

/** Agents pass through the A2A Adapter and come out as A2A agents. */
function AdapterFlow() {
  return (
    <div className="adapter-flow" role="img" aria-label="Claude Code, Codex, LangGraph, CrewAI and n8n pass through the A2A Adapter and become A2A agents.">
      {FLOW_LOGOS.map((name, i) => (
        <div key={name} style={{ display: 'contents' }}>
          <span style={{ width: 44, height: 44, borderRadius: 12, border: '1px solid #2A2E35', background: '#111317', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0.8 }}>
            <FrameworkLogo name={name} size={22} />
          </span>
          <div className="flow-line" />
          <span className={`adapter-gate${i === 0 ? ' first' : ''}${i === FLOW_LOGOS.length - 1 ? ' last' : ''}`}>{i === 2 ? 'A2A Adapter' : ''}</span>
          <div className="flow-line out" />
          <span className="flow-tile flow-tile-a2a">
            <FrameworkLogo name={name} size={22} />
            <span className="mono flow-badge">A2A</span>
          </span>
        </div>
      ))}
    </div>
  )
}

export function Features() {
  return (
    <>
      <div className="home-grid">
        <FeatureCard title="Many agents, one message" text="Mention the agents you need. Hybro hands each its part and brings their answers together.">
          <RoomDemo />
        </FeatureCard>
        <FeatureCard title="Other agents can work with yours" text="Clients send work to your agents. Every message lands in Sessions, and the ones that need you stand out.">
          <SessionsDemo />
        </FeatureCard>
        <FeatureCard title="Agents propose. You decide." text="Your rules hold the messages that matter, and agents ask when they need you. Both wait in Notifications until you decide.">
          <ApprovalDemo />
        </FeatureCard>
        <FeatureCard title="Put your agents in groups" text="Group agents by team, like Engineering or Finance. A client or a chat can use a whole group at once.">
          <GroupMap />
        </FeatureCard>
      </div>
      <div className="home-card" style={{ marginTop: 20, padding: 30, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))', gap: '28px 40px', alignItems: 'center' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <span className="mono adapter-tag">
            <span aria-hidden="true" />
            Open-source Python SDK · Apache 2.0
          </span>
          <h3 style={{ fontSize: 20, fontWeight: 500 }}>Any agent, one command from A2A</h3>
          <p className="home-card-text">The A2A Adapter is an open-source SDK and CLI. It wraps Claude Code, Codex, LangGraph, CrewAI and more, so they join your network as A2A agents.</p>
          <Link href="/a2a-adapter" className="btn btn-accent btn-accent-lg">
            Explore the A2A Adapter →
          </Link>
        </div>
        <AdapterFlow />
      </div>
    </>
  )
}
