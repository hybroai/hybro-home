'use client'

import Link from 'next/link'
import { Fragment, type ReactNode, type RefObject, useRef, useState } from 'react'
import { AVATAR } from '../avatars'
import { Avatar } from '../chrome'
import { HybroMark, HybroWordmark } from '../icons'
import { Mention } from '../mention'
import { useCopy } from '../use-tick'
import {
  AGENTS,
  agentLastUsed,
  newestSession,
  API_ENDPOINTS,
  CLIENTS,
  clientLastUsed,
  CLIENT_STATUS,
  type ConsoleState,
  type Decision,
  GROUPS,
  GROUP_MAP,
  type HeldId,
  ICON,
  MCP_TOOLS,
  MUTED,
  OVERVIEW,
  PROGRAMS,
  type ProgramKey,
  RELEASE_NOTES,
  RELEASE_NOTES_TITLE,
  RELEASE_QUESTION,
  type RuleKey,
  STATUS,
  getApprovals,
  getDecided,
  getRules,
  getSessions,
  groupsOf,
  isOffline,
  messageNote,
  notificationCount,
} from './console-data'
import { Icon, MessageDots, StatusLabel } from './console-ui'

type View = 'overview' | 'sessions' | 'chat' | 'agents' | 'groups' | 'clients' | 'connect' | 'rules' | 'provider'
type ChatId = 'oahu' | 'notes'

const MOBILE_VIEWS: [View, string][] = [
  ['overview', 'Overview'], ['sessions', 'Sessions'], ['chat', 'Chat'], ['agents', 'Agents'], ['groups', 'Groups'],
  ['clients', 'Clients'], ['connect', 'Connect'], ['rules', 'Rules'], ['provider', 'Settings'],
]

const CHAT_TITLES: Record<ChatId, string> = { oahu: 'Oahu trip for four', notes: RELEASE_NOTES_TITLE }

function NavSvg({ children, size = 16 }: { children: ReactNode; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  )
}

const NAV_ICON = {
  overview: <path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />,
  sessions: <><path d="m12 3 9 4.5-9 4.5-9-4.5z" /><path d="m3 12 9 4.5 9-4.5" /><path d="m3 16.5 9 4.5 9-4.5" /></>,
  chat: <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22z" />,
  agents: <><rect x="4" y="8" width="16" height="12" rx="2" /><path d="M12 8V4H8M2 14h2M20 14h2M9 13v2M15 13v2" /></>,
  groups: <><circle cx="9" cy="8" r="4" /><path d="M2 21a7 7 0 0 1 14 0M16 3.1a4 4 0 0 1 0 7.8M22 21a7 7 0 0 0-5-6.7" /></>,
  clients: <path d="M12 22v-5M9 8V2M15 8V2M18 8v5a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V8z" />,
  connect: <path d="m4 17 6-6-6-6M12 19h8" />,
  rules: <path d="M20 13c0 5-3.5 7.5-7.7 9a1 1 0 0 1-.6 0C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.2-2.7a1.2 1.2 0 0 1 1.6 0C14.5 3.8 17 5 19 5a1 1 0 0 1 1 1z" />,
  settings: <><circle cx="12" cy="12" r="3" /><path d="M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1 7 17M17 7l2.1-2.1" /></>,
  provider: <><rect x="5" y="5" width="14" height="14" rx="2" /><rect x="9" y="9" width="6" height="6" rx="1" /><path d="M9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3" /></>,
  docs: <path d="M12 7v14M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z" />,
  plus: <path d="M5 12h14M12 5v14" />,
}

const CHEVRON = 'm9 18 6-6-6-6'
const CLOSE = 'M18 6 6 18M6 6l12 12'
const DOWN = 'm6 9 6 6 6-6'

function Page({ title, lead, action, children }: { title: string; lead: string; action?: string; children: ReactNode }) {
  return (
    <div className="cx-page">
      <div className="cx-head">
        <div>
          <div className="cx-title">{title}</div>
          <p className="cx-lead">{lead}</p>
        </div>
        {action && <span className="cx-pri">+ {action}</span>}
      </div>
      {children}
    </div>
  )
}

function Table({ cols, head, children }: { cols: string; head: string[]; children: ReactNode }) {
  return (
    <div className="cx-table" style={{ ['--cx-cols' as string]: cols }}>
      <div className="cx-tr cx-th">{head.map((h) => <span key={h}>{h}</span>)}</div>
      {children}
    </div>
  )
}

function Panel({ label, title, sub, onClose, headRef, children }: { label: string; title: ReactNode; sub: ReactNode; onClose: () => void; headRef: RefObject<HTMLDivElement | null>; children: ReactNode }) {
  return (
    <section className="cx-panel" aria-label={label}>
      <div className="cx-ph">
        <div ref={headRef} tabIndex={-1} style={{ minWidth: 0, outline: 'none' }}>
          <div className="cx-ellipsis" style={{ fontWeight: 500, color: '#F2F4F7' }}>{title}</div>
          <div style={{ marginTop: 2, fontSize: 12, color: MUTED }}>{sub}</div>
        </div>
        <button type="button" className="cx-x" onClick={onClose} aria-label="Close"><Icon d={CLOSE} size={15} /></button>
      </div>
      <div className="cx-pb">{children}</div>
    </section>
  )
}

function Switch({ on, label, onToggle }: { on: boolean; label: string; onToggle: () => void }) {
  return <button type="button" className="cx-switch" role="switch" aria-checked={on} aria-label={label} onClick={onToggle} />
}

// The form goes away once sent, so focus moves to `after`: the chat's question card or the panel heading.
function AnswerBox({ value, onChange, onSend, after }: { value: string; onChange: (v: string) => void; onSend: () => void; after: RefObject<HTMLElement | null> }) {
  return (
    <form className="cx-answer" onSubmit={(e) => { e.preventDefault(); if (!value.trim()) return; onSend(); after.current?.focus() }}>
      <input className="cx-input" placeholder="Type your answer…" value={value} onChange={(e) => onChange(e.target.value)} aria-label="Your answer" />
      <button type="submit" className="cx-pri" disabled={!value.trim()}>Send</button>
    </form>
  )
}

/** A clickable mock of the Hybro console: Overview, Sessions, Chat, Agents, Groups, Clients, Connect, Rules and Settings. */
export function AppPreview() {
  const [view, setView] = useState<View>('overview')
  const [chat, setChat] = useState<ChatId>('oahu')
  // The side panel: '' for none, 'notifications', or the id of the session it shows.
  const [panel, setPanel] = useState('')
  // Approve and Refuse remove the button that has focus, so focus moves to the panel heading.
  const panelHead = useRef<HTMLDivElement>(null)
  const questionCard = useRef<HTMLDivElement>(null)
  const [state, setState] = useState<ConsoleState>({ decisions: {}, answered: false })
  const [answerText, setAnswerText] = useState('')
  const [responsesOpen, setResponsesOpen] = useState(true)
  const [mapView, setMapView] = useState(true)
  const [program, setProgram] = useState<ProgramKey>('claude')
  const [rules, setRules] = useState<Record<RuleKey, boolean>>({ billing: false, deploy: true, echo: true })
  const [tokenOn, setTokenOn] = useState(true)
  const addressCopy = useCopy()
  const snippetCopy = useCopy()

  const sessions = getSessions(state)
  const approvals = getApprovals(state)
  const count = notificationCount(state)

  const go = (next: View, nextChat?: ChatId) => {
    setView(next)
    setPanel('')
    if (nextChat) setChat(nextChat)
  }
  const decide = (id: HeldId, d: Decision) => {
    setState((s) => ({ ...s, decisions: { ...s.decisions, [id]: d } }))
    panelHead.current?.focus()
  }
  const answer = () => setState((s) => ({ ...s, answered: true }))

  const navButton = (key: View, label: string, icon: ReactNode, size = 16) => (
    <button type="button" className="cx-nav" onClick={() => go(key)} aria-current={view === key ? 'page' : undefined}>
      <NavSvg size={size}>{icon}</NavSvg>
      {label}
    </button>
  )
  const parent = (label: string, icon: ReactNode, open: boolean, onPick: () => void, children: ReactNode) => (
    <>
      <button type="button" className="cx-nav" onClick={onPick}>
        <NavSvg>{icon}</NavSvg>
        {label}
        <span className="cx-chev" style={{ transform: open ? 'rotate(90deg)' : undefined }}><Icon d={CHEVRON} /></span>
      </button>
      {open && <div className="cx-sub">{children}</div>}
    </>
  )

  let body: ReactNode
  if (view === 'overview') {
    const maxBar = Math.max(...OVERVIEW.bars.map((b) => b.total))
    body = (
      <Page title="Overview" lead="What your agents did in the last 30 days.">
        <div className="cx-cards">
          {OVERVIEW.cards.map((c) => (
            <button key={c.label} type="button" className="cx-card cx-press" onClick={() => go(c.view)}>
              <span className="cx-card-label">{c.label}</span>
              <span className="cx-card-value">{c.value}</span>
              <span className="cx-card-label">{c.sub}</span>
            </button>
          ))}
        </div>
        <div className="cx-card" style={{ marginTop: 12 }}>
          <div className="cx-chart-head">
            <span style={{ fontWeight: 500, color: '#E3E6EB' }}>Sessions over time</span>
            <span className="cx-legend"><span><i style={{ background: '#3DBFCF' }} />Sessions</span><span><i style={{ background: '#F87171' }} />Failed</span></span>
          </div>
          <div className="cx-bars" role="img" aria-label={`Sessions a day over the last 30 days, ${OVERVIEW.bars.filter((b) => b.failed).length} of them with a failed session.`}>
            {OVERVIEW.bars.map((b, i) => (
              <div key={i} className="cx-bar">
                {b.failed > 0 && <div style={{ height: `${(100 * b.failed) / maxBar}%`, background: '#F87171', borderRadius: '2px 2px 0 0' }} />}
                <div style={{ height: `${(100 * (b.total - b.failed)) / maxBar}%`, background: '#3DBFCF', opacity: 0.8, borderRadius: b.failed ? 0 : '2px 2px 0 0' }} />
              </div>
            ))}
          </div>
          <div className="cx-axis"><span>Nov 26</span><span>Today</span></div>
        </div>
        <div style={{ marginTop: 16 }}>
          <Table cols="minmax(0, 1.4fr) minmax(0, 0.6fr) minmax(0, 0.7fr) minmax(0, 2fr)" head={['Agent', 'Sessions', 'Error rate', 'Newest session']}>
            {OVERVIEW.agents.map((a) => (
              <div key={a.agent} className="cx-tr">
                <span className="cx-who"><Avatar src={AGENTS[a.agent].img} size={20} radius={5} />{AGENTS[a.agent].name}</span>
                <span>{a.sessions}</span>
                <span>{a.rate}</span>
                <span style={{ color: '#A8AEB8' }}>{newestSession(sessions, a.agent)?.title}</span>
              </div>
            ))}
          </Table>
        </div>
      </Page>
    )
  } else if (view === 'sessions') {
    const open = sessions.find((s) => s.id === panel)
    body = (
      <>
        <Page title="Sessions" lead="What your clients and agents sent to each other.">
          <div className="cx-toolbar" aria-hidden="true">
            <span className="cx-input cx-fake"><Icon d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM21 21l-4.3-4.3" size={13} />Search sessions</span>
            <span className="cx-filter">+ Status</span><span className="cx-filter">+ Client</span><span className="cx-filter">+ Agent</span><span className="cx-filter">+ Created</span>
            <span className="cx-sort">Sort: Last activity</span>
          </div>
          <Table cols="minmax(0, 2.3fr) minmax(0, 1fr) minmax(0, 1.15fr) minmax(0, 1fr) minmax(0, 0.8fr)" head={['Session', 'Client', 'Status', 'Messages sent', 'Last activity']}>
            {sessions.map((s) => (
              <button key={s.id} type="button" className="cx-tr" aria-pressed={panel === s.id} onClick={() => setPanel(panel === s.id ? '' : s.id)}>
                <span style={{ color: '#F2F4F7' }}>{s.title}</span>
                <span>{s.client}</span>
                <StatusLabel status={s.status} />
                <MessageDots statuses={s.messages.map((m) => m.status)} />
                <span style={{ color: MUTED }}>{s.ago}</span>
              </button>
            ))}
          </Table>
        </Page>
        {open && (
          <Panel key={open.id} label="Session" title={open.title} sub={<>{open.client} · <span style={{ color: STATUS[open.status].color }}>{STATUS[open.status].label}</span></>} onClose={() => setPanel('')} headRef={panelHead}>
            {open.messages.map((m, i) => {
              const a = AGENTS[m.agent]
              const badge = <span className="cx-badge cx-badge-agent"><Avatar src={a.img} size={15} radius={4} />{a.name}</span>
              return (
                <div key={i} className="cx-msg">
                  <div className="cx-msg-meta"><span className="cx-badge cx-badge-client">{open.client}</span>to{badge}</div>
                  <div style={{ color: '#E3E6EB', whiteSpace: 'pre-line' }}>{m.text}</div>
                  {m.reply ? (
                    <div className="cx-reply">
                      <div className="cx-msg-meta">{badge}replied · took {m.took}</div>
                      <div style={{ color: '#C9CDD4', whiteSpace: 'pre-line' }}>{m.reply}</div>
                      {m.files.length > 0 && (
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                          {m.files.map((f) => <span key={f} className="cx-file mono"><Icon d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7zM14 2v5h6" size={12} />{f}</span>)}
                        </div>
                      )}
                    </div>
                  ) : (
                    <StatusLabel status={m.status} note={messageNote(m)} />
                  )}
                  {m.status === 'approval' && (
                    <div className="cx-actions">
                      <button type="button" className="cx-refuse" onClick={() => decide(open.id as HeldId, 'refused')}>Refuse</button>
                      <button type="button" className="cx-pri" onClick={() => decide(open.id as HeldId, 'approved')}>Approve</button>
                    </div>
                  )}
                </div>
              )
            })}
          </Panel>
        )}
      </>
    )
  } else if (view === 'chat') {
    const notes = chat === 'notes'
    const done = !notes || state.answered
    const responses = notes
      ? [{ name: 'Reporting Agent', img: AGENTS.reporting.img, took: '28 s' }]
      : [{ name: 'Weather Agent', img: AVATAR.weather, took: '9 s' }, { name: 'Travel Planner Agent', img: AVATAR.travel, took: '1 min 4 s' }]
    const sections = notes
      ? [{ h: 'Checkout v2.8.1', lines: RELEASE_NOTES }]
      : [
          { h: 'Weather', lines: ['Warm all week, 26 to 29°C.', 'Rain is likely on Thursday, so the North Shore day moves to Wednesday.'] },
          { h: 'Plan', lines: ['Day 1: Waikiki and Diamond Head at sunrise', 'Day 2: Pearl Harbor and downtown Honolulu', 'Day 3: North Shore beaches and food trucks', 'Day 4: Kailua, and a kayak trip to the Mokes', 'Days 5 to 7: Hanauma Bay, Ko Olina, and a slow last day'] },
        ]
    body = (
      <div className="cx-chat">
        <div className="cx-chat-scroll">
          <div className="cx-chat-col">
            <div className="cx-bubble">
              {notes ? <Mention name="Reporting Agent" img={AGENTS.reporting.img} /> : <><Mention name="Weather Agent" img={AVATAR.weather} /> <Mention name="Travel Planner Agent" img={AVATAR.travel} /></>}{' '}
              {notes ? 'Draft release notes for checkout v2.8.1.' : "Plan a 7-day trip to Oahu for four people, and check Honolulu's weather for the week"}
            </div>
            {!done && <StatusLabel status="answer" note="Reporting Agent needs your answer" />}
            {notes && (
              <div ref={questionCard} tabIndex={-1} className="cx-card cx-stack" style={{ outline: 'none' }}>
                <div className="cx-who" style={{ fontSize: 12.5, color: MUTED }}><Avatar src={AGENTS.reporting.img} size={20} radius={5} />Reporting Agent asks</div>
                <div style={{ color: '#F2F4F7' }}>{RELEASE_QUESTION}</div>
                {state.answered ? <div className="cx-quote">You answered: {answerText.trim()}</div> : <AnswerBox value={answerText} onChange={setAnswerText} onSend={answer} after={questionCard} />}
              </div>
            )}
            {done && (
              <>
                <span className="cx-st" style={{ color: MUTED }}><Icon d={ICON.done} color="#4ADE80" />{notes ? 'Finished in 41 s' : 'Finished in 1 min 18 s'}</span>
                {sections.map((s) => (
                  <div key={s.h}>
                    <div className="cx-chat-h">{s.h}</div>
                    {s.lines.map((l) => <div key={l} className="cx-chat-line">{l}</div>)}
                  </div>
                ))}
                <div className="cx-responses">
                  <button type="button" onClick={() => setResponsesOpen(!responsesOpen)} aria-expanded={responsesOpen}>
                    <span className="cx-chev" style={{ marginLeft: 0, transform: responsesOpen ? 'rotate(90deg)' : undefined }}><Icon d={CHEVRON} size={13} /></span>
                    Agent responses · {responses.length === 1 ? '1 call' : `${responses.length} calls`}
                  </button>
                  {responsesOpen && responses.map((r) => (
                    <div key={r.name} className="cx-response">
                      <Avatar src={r.img} size={20} radius={5} />
                      <span style={{ flex: 1, color: '#E3E6EB' }}>{r.name}</span>
                      <span style={{ color: MUTED }}>{r.took}</span>
                      <span style={{ color: '#4ADE80' }}>Completed</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
        <div className="cx-composer" aria-hidden="true">
          <div style={{ minHeight: 22, color: '#6E7480' }}>Type a message… Use @ to mention agents</div>
          <div className="cx-composer-row">
            <span className="cx-chip">Ultimate</span>
            <span className="cx-chip">Room agents</span>
            <span style={{ marginLeft: 'auto', color: MUTED }}>@</span>
            <span className="cx-send"><Icon d="m5 12 7-7 7 7M12 19V5" /></span>
          </div>
        </div>
      </div>
    )
  } else if (view === 'agents') {
    body = (
      <Page title="Agents" lead="The agents your clients can send work to." action="Add agent">
        <Table cols="minmax(0, 1.25fr) minmax(0, 2.1fr) minmax(0, 0.9fr) minmax(0, 0.7fr) minmax(0, 1fr) minmax(0, 0.8fr)" head={['Agent', 'What it does', 'Groups', 'Status', 'Origin', 'Last used']}>
          {(Object.keys(AGENTS) as (keyof typeof AGENTS)[]).map((key) => {
            const a = AGENTS[key]
            return (
              <div key={key} className="cx-tr">
                <span className="cx-who" style={{ color: '#F2F4F7' }}><Avatar src={a.img} size={20} radius={5} style={a.offline ? { opacity: 0.5 } : undefined} />{a.name}</span>
                <span style={{ color: '#A8AEB8' }}>{a.does}</span>
                <span>{groupsOf(key)}</span>
                <span className="cx-st" style={{ color: a.offline ? MUTED : '#4ADE80' }}><Icon d={a.offline ? ICON.off : ICON.done} size={13} />{a.offline ? 'Offline' : 'Online'}</span>
                <span style={{ color: '#A8AEB8' }}>{a.origin}</span>
                <span style={{ color: MUTED }}>{agentLastUsed(sessions, key)}</span>
              </div>
            )
          })}
        </Table>
      </Page>
    )
  } else if (view === 'groups') {
    body = (
      <Page title="Groups" lead="Sets of agents. A client or a chat can use a whole group." action="Create group">
        <div className="cx-seg" role="group" aria-label="Groups view" style={{ marginBottom: 12 }}>
          <button type="button" aria-pressed={!mapView} onClick={() => setMapView(false)}>List</button>
          <button type="button" aria-pressed={mapView} onClick={() => setMapView(true)}>Map</button>
        </div>
        {mapView ? (
          <div className="cx-map">
            <svg viewBox={`0 0 ${GROUP_MAP.w} ${GROUP_MAP.h}`} role="img" aria-label="Map of the groups. Groups are teal, agents grey, offline agents dashed.">
              {GROUP_MAP.links.map(([i, j]) => (
                <line key={`${i}-${j}`} x1={GROUP_MAP.nodes[i].x} y1={GROUP_MAP.nodes[i].y} x2={GROUP_MAP.nodes[j].x} y2={GROUP_MAP.nodes[j].y} stroke="hsl(215 14% 30%)" strokeWidth="1" />
              ))}
              {GROUP_MAP.nodes.map((n) => {
                const group = n.kind === 'group'
                const offline = isOffline(n)
                return (
                  <g key={n.name}>
                    <circle cx={n.x} cy={n.y} r={group ? 8 : 6} fill={group ? 'hsl(186 62% 52%)' : offline ? 'none' : 'hsl(215 16% 62%)'} stroke={offline ? 'hsl(215 12% 45%)' : 'none'} strokeWidth="1.5" strokeDasharray={offline ? '2 2' : undefined} />
                    <text x={n.x} y={n.y - (group ? 15 : 13)} textAnchor="middle" fontSize={group ? 13 : 11.5} fontWeight={group ? 600 : 400} fill="hsl(210 25% 86%)" stroke="hsl(216 15% 6%)" strokeWidth="4" paintOrder="stroke">{n.name}</text>
                  </g>
                )
              })}
            </svg>
            <div className="cx-map-legend" aria-hidden="true">
              <span><i style={{ background: 'hsl(186 62% 52%)' }} />Group</span>
              <span><i style={{ background: 'hsl(215 16% 62%)' }} />Agent</span>
              <span><i style={{ border: '1.5px dashed hsl(215 12% 45%)' }} />Offline</span>
            </div>
          </div>
        ) : (
          <Table cols="minmax(0, 1fr) minmax(0, 1.6fr) minmax(0, 0.6fr) minmax(0, 1.2fr)" head={['Group', 'Agents', 'Size', 'Used by']}>
            {GROUPS.map((g) => (
              <div key={g.name} className="cx-tr">
                <span className="cx-who" style={{ color: '#F2F4F7' }}><span className="cx-group-dot" />{g.name}</span>
                <span className="cx-who">
                  {g.members.map((k, i) => <Avatar key={k} src={AGENTS[k].img} size={20} radius={5} style={{ border: '2px solid #111317', marginLeft: i ? -7 : 0 }} />)}
                  <span className="cx-ellipsis" style={{ marginLeft: 6, color: '#A8AEB8' }}>{g.members.map((k) => AGENTS[k].name.replace(' Agent', '')).join(', ')}</span>
                </span>
                <span>{g.members.length}</span>
                <span style={{ color: '#A8AEB8' }}>{g.usedBy}</span>
              </div>
            ))}
          </Table>
        )}
      </Page>
    )
  } else if (view === 'clients') {
    body = (
      <Page title="Clients" lead="The programs that send work to your agents. Each has its own token." action="Create client">
        <Table cols="minmax(0, 1.3fr) minmax(0, 1.1fr) minmax(0, 1fr) minmax(0, 0.6fr) minmax(0, 0.8fr) minmax(0, 0.8fr)" head={['Client', 'Status', 'Last used through', 'Sessions', 'Last used', 'Created']}>
          {CLIENTS.map((c) => {
            const st = CLIENT_STATUS[c.status]
            return (
              <div key={c.name} className="cx-tr">
                <span style={{ color: '#F2F4F7' }}>{c.name}</span>
                <span className="cx-st" style={{ color: st.color }}><Icon d={st.icon} size={13} />{st.label}</span>
                <span style={{ color: '#A8AEB8' }}>{c.via}</span>
                <span>{c.sessions}</span>
                <span style={{ color: MUTED }}>{clientLastUsed(sessions, c)}</span>
                <span style={{ color: MUTED }}>{c.created}</span>
              </div>
            )
          })}
        </Table>
        <div className="cx-setting">
          <div>
            <div style={{ color: '#E3E6EB' }}>Require a client token</div>
            <div style={{ fontSize: 12, color: MUTED }}>{tokenOn ? 'Every client sends its token. Hybro Chat does not need one.' : 'Any program that can reach Hybro can use your agents.'}</div>
          </div>
          <Switch on={tokenOn} label="Require a client token" onToggle={() => setTokenOn(!tokenOn)} />
        </div>
      </Page>
    )
  } else if (view === 'connect') {
    const p = PROGRAMS[program]
    const api = program === 'api'
    body = (
      <Page title="Connect" lead="Connect a program to Hybro, so it can use your agents." action="Create client">
        <div className="cx-tabs" role="tablist" aria-label="Program">
          {(Object.keys(PROGRAMS) as ProgramKey[]).map((k) => (
            <button key={k} type="button" role="tab" className="cx-tab" aria-selected={program === k} onClick={() => setProgram(k)}>{PROGRAMS[k].label}</button>
          ))}
        </div>
        <div className="cx-connect">
          <div className="cx-strong">Address</div>
          <div className="cx-code-line">
            <code className="mono">{p.address}</code>
            <button type="button" className="cx-sec" onClick={() => addressCopy.copy(p.address)}>{addressCopy.copied ? 'Copied' : 'Copy'}</button>
          </div>
          <div className="cx-snippet-head">
            <div><div className="cx-strong">{p.heading}</div><div style={{ fontSize: 12.5, color: MUTED }}>{p.hint}</div></div>
            <button type="button" className="cx-sec" onClick={() => snippetCopy.copy(p.snippet)}>{snippetCopy.copied ? 'Copied' : 'Copy'}</button>
          </div>
          <pre className="mono cx-snippet">{p.snippet}</pre>
          <div style={{ fontSize: 12.5, color: MUTED }}>Replace &lt;client token&gt; with the token you got when you created the client.</div>
          <div className="cx-strong" style={{ marginTop: 8 }}>{api ? 'Endpoints' : 'What the assistant can do'}</div>
          <div className="cx-list" style={{ ['--cx-cols' as string]: 'minmax(0, 1fr) minmax(0, 1.8fr)' }}>
            {(api ? API_ENDPOINTS : MCP_TOOLS).map(([k, d]) => (
              <div key={k} className="cx-tr"><span className="mono" style={{ fontSize: 12, color: '#A8AEB8' }}>{k}</span><span>{d}</span></div>
            ))}
          </div>
        </div>
      </Page>
    )
  } else if (view === 'rules') {
    body = (
      <Page title="Rules" lead="What Hybro does when a client sends a message to an agent." action="Add rule">
        <Table cols="minmax(0, 1.4fr) minmax(0, 1fr) minmax(0, 1.3fr) 60px" head={['When a message goes to', 'Hybro should', 'Last 30 days', 'On']}>
          {getRules(rules, approvals.length).map((r) => (
            <div key={r.agent ?? 'other'} className="cx-tr" style={{ minHeight: 46 }}>
              <span className="cx-who" style={{ color: '#F2F4F7' }}>{r.agent && <Avatar src={AGENTS[r.agent].img} size={20} radius={5} />}{r.agent ? AGENTS[r.agent].name : 'Every other agent'}</span>
              <span><span className="cx-select">{r.action}<Icon d={DOWN} size={12} /></span></span>
              <span style={{ color: '#A8AEB8' }}>{r.last}</span>
              <span>
                {r.agent
                  ? <Switch on={rules[r.agent]} label={`Rule for ${AGENTS[r.agent].name}`} onToggle={() => setRules({ ...rules, [r.agent as RuleKey]: !rules[r.agent as RuleKey] })} />
                  : <span style={{ fontSize: 12, color: MUTED }}>Always on</span>}
              </span>
            </div>
          ))}
        </Table>
        <p style={{ margin: '14px 0 0', fontSize: 12.5, color: MUTED }}>A change applies to new messages only. A message that waits for you keeps the rule it got.</p>
      </Page>
    )
  } else {
    body = (
      <Page title="Model provider" lead="The service behind Chat and the agents that come with Hybro.">
        <div style={{ maxWidth: 760 }}>
          <div className="cx-form-row" style={{ paddingBottom: 18, borderBottom: '1px solid #1F2228' }}>
            <div><div className="cx-strong">Provider</div><div style={{ fontSize: 12.5, color: MUTED }}>Your own agents do not need it.</div></div>
            <div className="cx-provider">
              <div>
                <div style={{ color: '#F2F4F7' }}>OpenAI</div>
                <span className="cx-st" style={{ fontSize: 12.5, color: '#4ADE80' }}><Icon d={ICON.done} size={13} />Connected with a ChatGPT account</span>
              </div>
              <span style={{ display: 'flex', gap: 8 }}><span className="cx-sec">Sign in again</span><span className="cx-sec">Change provider</span></span>
            </div>
          </div>
          <div className="cx-form-row" style={{ paddingTop: 18 }}>
            <div className="cx-strong">Models</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div style={{ fontSize: 12.5, color: '#C9CDD4' }}>Text model</div>
              <div className="cx-input cx-fake" style={{ justifyContent: 'space-between', height: 34 }}><span className="mono" style={{ fontSize: 12.5 }}>gpt-6.1-sol</span><Icon d={DOWN} size={13} color={MUTED} /></div>
              <div style={{ fontSize: 12, color: MUTED }}>Used by Chat and the text agents. Applies right away.</div>
              <div style={{ marginTop: 10, fontSize: 12.5, color: '#C9CDD4' }}>Image model</div>
              <div style={{ fontSize: 12, color: MUTED }}>Making images needs an OpenAI API key, so it is off.</div>
            </div>
          </div>
        </div>
      </Page>
    )
  }

  const decided = getDecided(state)

  return (
    <figure className="app-window cx" aria-label="Interactive preview of the Hybro console" onKeyDown={(e) => { if (e.key === 'Escape') setPanel('') }}>
      <div className="cx-top">
        <span className="cx-lights" aria-hidden="true"><span /><span /><span /></span>
        <span style={{ marginLeft: 10, display: 'inline-flex', alignItems: 'center', gap: 7 }}>
          <HybroMark size={18} />
          <HybroWordmark size={19} />
        </span>
        <span className="cx-search hide-sm" aria-hidden="true"><Icon d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM21 21l-4.3-4.3" />Search Console…<span className="cx-kbd">⌘ K</span></span>
        <button type="button" className="cx-bell" onClick={() => setPanel(panel === 'notifications' ? '' : 'notifications')} aria-expanded={panel === 'notifications'} aria-label={`Notifications, ${count} waiting`}>
          <Icon d="M10.3 21a1.9 1.9 0 0 0 3.4 0M3.3 15.3A1 1 0 0 0 4 17h16a1 1 0 0 0 .7-1.7C19.4 14 18 12.5 18 8A6 6 0 0 0 6 8c0 4.5-1.4 6-2.7 7.3" size={15} />
          <span className="hide-sm">Notifications</span>
          {count > 0 && <span className="cx-count" aria-hidden="true">{count}</span>}
        </button>
      </div>

      <div className="show-sm app-chips" role="tablist" aria-label="Console view">
        {MOBILE_VIEWS.map(([key, label]) => (
          <button key={key} type="button" role="tab" aria-selected={view === key} onClick={() => go(key)} className="chip-btn">{label}</button>
        ))}
      </div>

      <div className="cx-body">
        <nav className="cx-side hide-sm" aria-label="Console">
          {navButton('overview', 'Overview', NAV_ICON.overview)}
          <div className="cx-label">Work</div>
          {navButton('sessions', 'Sessions', NAV_ICON.sessions)}
          {parent('Chat', NAV_ICON.chat, view === 'chat', () => go('chat'), (
            <>
              <button type="button" className="cx-nav" onClick={() => go('chat', 'oahu')}><NavSvg size={15}>{NAV_ICON.plus}</NavSvg>New chat</button>
              <div className="cx-label" style={{ paddingTop: 8 }}>Recent</div>
              {(Object.keys(CHAT_TITLES) as ChatId[]).map((id) => (
                <button key={id} type="button" className="cx-nav" onClick={() => go('chat', id)} aria-current={view === 'chat' && chat === id ? 'page' : undefined}>
                  <span className="cx-ellipsis">{CHAT_TITLES[id]}</span>
                </button>
              ))}
            </>
          ))}
          <div className="cx-label">Manage</div>
          {parent('Agents', NAV_ICON.agents, view === 'agents' || view === 'groups', () => go('agents'), (
            <>{navButton('agents', 'Agents', NAV_ICON.agents, 15)}{navButton('groups', 'Groups', NAV_ICON.groups, 15)}</>
          ))}
          {parent('Clients', NAV_ICON.clients, view === 'clients' || view === 'connect', () => go('clients'), (
            <>{navButton('clients', 'Clients', NAV_ICON.clients, 15)}{navButton('connect', 'Connect', NAV_ICON.connect, 15)}</>
          ))}
          {navButton('rules', 'Rules', NAV_ICON.rules)}
          {parent('Settings', NAV_ICON.settings, view === 'provider', () => go('provider'), navButton('provider', 'Model provider', NAV_ICON.provider, 15))}
          <div style={{ flex: 1 }} />
          <Link href="/docs" className="cx-nav"><NavSvg>{NAV_ICON.docs}</NavSvg>Documentation</Link>
          <div className="cx-user"><span className="cx-initials" aria-hidden="true">AM</span><span><span style={{ display: 'block', fontSize: 12.5, color: '#E3E6EB' }}>Alex Morgan</span><span style={{ display: 'block', fontSize: 11.5, color: MUTED }}>Owner</span></span></div>
        </nav>

        <div className="cx-main">
          {/* A key per view and chat, so each one opens scrolled to the top. */}
          <Fragment key={view === 'chat' ? `chat-${chat}` : view}>{body}</Fragment>
          {panel === 'notifications' && (
            <Panel label="Notifications" title="Notifications" sub="These wait for you: messages your rules hold, and questions from agents in your chats." onClose={() => setPanel('')} headRef={panelHead}>
              {approvals.length > 0 && <div className="cx-section">Approvals · {approvals.length}</div>}
              {approvals.map((a) => {
                const held = a.messages[a.messages.length - 1]
                const to = AGENTS[held.agent]
                return (
                <div key={a.id} className="cx-card cx-stack">
                  <div className="cx-row-between"><span className="cx-ellipsis" style={{ fontWeight: 500, color: '#F2F4F7' }}>{a.title}</span><span className="cx-small">{a.ago}</span></div>
                  <div className="cx-small">{a.client}</div>
                  <div className="cx-who" style={{ color: '#E3A23B' }}><Avatar src={to.img} size={18} radius={5} />Send this message to {to.name}?</div>
                  <div className="cx-quote">{held.text}</div>
                  <div className="cx-actions">
                    <button type="button" className="cx-textbtn" onClick={() => { setView('sessions'); setPanel(a.id) }}>View session</button>
                    <span style={{ flex: 1 }} />
                    <button type="button" className="cx-refuse" onClick={() => decide(a.id as HeldId, 'refused')}>Refuse</button>
                    <button type="button" className="cx-pri" onClick={() => decide(a.id as HeldId, 'approved')}>Approve</button>
                  </div>
                </div>
                )
              })}
              {!state.answered && (
                <>
                  <div className="cx-section">Questions from your chats · 1</div>
                  <div className="cx-card cx-stack">
                    <div className="cx-row-between"><span className="cx-ellipsis" style={{ fontWeight: 500, color: '#F2F4F7' }}>{CHAT_TITLES.notes}</span><span className="cx-small">{sessions.find((s) => s.id === 'notes')?.ago}</span></div>
                    <div className="cx-who" style={{ color: '#E3A23B' }}><Avatar src={AGENTS.reporting.img} size={18} radius={5} />Reporting Agent asks</div>
                    <div style={{ color: '#E3E6EB' }}>{RELEASE_QUESTION}</div>
                    <AnswerBox value={answerText} onChange={setAnswerText} onSend={answer} after={panelHead} />
                  </div>
                </>
              )}
              {decided.map((line) => <span key={line} className="cx-st" style={{ color: MUTED, fontSize: 12.5 }}><Icon d="M20 6 9 17l-5-5" size={13} />{line}</span>)}
              {count === 0 && <div style={{ padding: '24px 0', textAlign: 'center', color: MUTED }}>Nothing waits for you.</div>}
            </Panel>
          )}
        </div>
      </div>
    </figure>
  )
}
