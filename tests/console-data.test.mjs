import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, it } from 'node:test'
import {
  AGENTS,
  CLIENTS,
  GROUPS,
  GROUP_MAP,
  OVERVIEW,
  PROGRAMS,
  STATUS,
  agentLastUsed,
  clientLastUsed,
  getApprovals,
  getDecided,
  getRules,
  getSessions,
  messageDots,
  messageNote,
  notificationCount,
} from '../components/site/home/console-data.ts'

const ROOT = join(import.meta.dirname, '..')
const START = { decisions: {}, answered: false }
const byId = (state) => Object.fromEntries(getSessions(state).map((s) => [s.id, s]))

describe('console sessions and notifications', () => {
  it('starts with two held messages and one question waiting', () => {
    const s = byId(START)
    assert.equal(s.rel.status, 'approval')
    assert.equal(s.stg.status, 'approval')
    assert.equal(s.notes.status, 'answer')
    assert.equal(notificationCount(START), 3)
    assert.deepEqual(getApprovals(START).map((a) => a.id), ['rel', 'stg'])
    assert.deepEqual(getDecided(START), [])
  })

  it('runs an approved message and stops a refused one', () => {
    const state = { decisions: { rel: 'approved', stg: 'refused' }, answered: false }
    const s = byId(state)
    assert.equal(s.rel.status, 'running')
    assert.equal(s.rel.messages.at(-1).status, 'running')
    assert.equal(s.stg.status, 'refused')
    assert.equal(s.stg.messages.at(-1).status, 'refused')
    assert.deepEqual(getApprovals(state), [])
    assert.deepEqual(getDecided(state), ['Approved: Release checkout v2.8.1', 'Refused: Restart the staging services'])
    assert.equal(notificationCount(state), 1)
  })

  it('finishes the release notes once the question is answered', () => {
    const state = { decisions: {}, answered: true }
    const notes = byId(state).notes
    assert.equal(notes.status, 'completed')
    assert.ok(notes.messages[0].reply.length > 0)
    assert.equal(notificationCount(state), 2)
    assert.deepEqual(getDecided(state), [`Answered: ${notes.title}`])
  })

  it('lists every session that waits for approval', () => {
    assert.deepEqual(getApprovals(START), getSessions(START).filter((s) => s.status === 'approval'))
  })

  it('keeps the session order and times when the visitor decides', () => {
    const before = getSessions(START).map((s) => `${s.id} ${s.ago}`)
    const after = getSessions({ decisions: { rel: 'approved', stg: 'refused' }, answered: true }).map((s) => `${s.id} ${s.ago}`)
    assert.deepEqual(after, before)
  })

  it('explains every message that has no reply', () => {
    for (const session of getSessions({ decisions: { stg: 'refused' }, answered: false })) {
      for (const m of session.messages) {
        if (m.reply) continue
        const note = messageNote(m)
        assert.ok(note, `${session.title}: ${m.status}`)
        if (!m.ask && m.status !== 'running') assert.ok(note.includes(AGENTS[m.agent].name), note)
      }
    }
  })

  it('names a known agent and a label for every message', () => {
    for (const session of getSessions(START)) {
      assert.equal(CLIENTS.find((c) => c.name === session.client)?.status, 'active', session.client)
      assert.ok(session.messages.length > 0, session.title)
      assert.ok(STATUS[session.status], session.title)
      for (const m of session.messages) {
        assert.ok(AGENTS[m.agent], `${session.title}: ${m.agent}`)
        assert.ok(STATUS[m.status], `${session.title}: ${m.status}`)
      }
    }
  })
})

describe('messageDots', () => {
  it('shows up to six dots and counts the rest', () => {
    assert.deepEqual(messageDots(['completed', 'running']), { dots: ['completed', 'running'], more: '' })
    const long = messageDots(Array(16).fill('completed'))
    assert.equal(long.dots.length, 6)
    assert.equal(long.more, '+10')
  })
})

describe('console agents and groups', () => {
  it('has an avatar file for every agent', () => {
    for (const [key, agent] of Object.entries(AGENTS)) assert.ok(existsSync(join(ROOT, 'public', agent.img)), `${key}: ${agent.img}`)
  })

  it('draws every group member once on the map, and only known agents', () => {
    const groupCount = GROUPS.length
    for (const [g, n] of GROUP_MAP.links) {
      assert.ok(g < groupCount)
      assert.equal(GROUP_MAP.nodes[n].kind, 'agent')
      assert.ok(GROUPS[g].members.includes(GROUP_MAP.nodes[n].key))
    }
    assert.equal(GROUP_MAP.links.length, GROUPS.reduce((n, g) => n + g.members.length, 0))
    const agentNodes = GROUP_MAP.nodes.filter((n) => n.kind === 'agent')
    assert.deepEqual(agentNodes.map((n) => n.key).sort(), Object.keys(AGENTS).sort())
    assert.deepEqual(agentNodes.filter((n) => AGENTS[n.key].offline).map((n) => n.key), ['docs'])
  })

  it('keeps every node inside the map', () => {
    for (const n of GROUP_MAP.nodes) {
      assert.ok(n.x > 30 && n.x < GROUP_MAP.w - 30, n.name)
      assert.ok(n.y > 30 && n.y < GROUP_MAP.h - 20, n.name)
    }
  })
})

describe('overview', () => {
  it('counts the same sessions as the clients table', () => {
    const sessions = OVERVIEW.cards.find((c) => c.label === 'Sessions')
    assert.equal(Number(sessions.value), CLIENTS.reduce((n, c) => n + c.sessions, 0))
  })

  it('states an error rate that matches its own numbers', () => {
    const card = OVERVIEW.cards.find((c) => c.label === 'Error rate')
    const [, failed, finished] = card.sub.match(/^(\d+) of (\d+) finished sessions$/)
    assert.equal(card.value, `${((100 * failed) / finished).toFixed(1)}%`)
  })

  it('charts the same 30 days as the cards', () => {
    assert.equal(OVERVIEW.bars.length, 30)
    for (const b of OVERVIEW.bars) assert.ok(b.failed <= b.total)
    const sessions = OVERVIEW.cards.find((c) => c.label === 'Sessions')
    const [, failed] = OVERVIEW.cards.find((c) => c.label === 'Error rate').sub.match(/^(\d+) of/)
    assert.equal(OVERVIEW.bars.reduce((n, b) => n + b.total, 0), Number(sessions.value))
    assert.equal(OVERVIEW.bars.reduce((n, b) => n + b.failed, 0), Number(failed))
  })

  it('counts today at least the sessions and failures in Sessions', () => {
    const today = OVERVIEW.bars.at(-1)
    const sessions = getSessions(START)
    assert.ok(today.total >= sessions.length, `${today.total} < ${sessions.length}`)
    assert.ok(today.failed >= sessions.filter((s) => s.status === 'failed').length)
  })

  it('counts the agents in the agents table', () => {
    const card = OVERVIEW.cards.find((c) => c.label === 'Agents')
    const all = Object.values(AGENTS)
    const offline = all.filter((a) => a.offline).length
    assert.equal(card.value, String(all.length))
    assert.equal(card.sub, `${all.length - offline} online, ${offline} offline`)
  })
})

describe('last used', () => {
  it('reads each client and agent from its newest session', () => {
    const sessions = getSessions(START)
    assert.equal(clientLastUsed(sessions, CLIENTS.find((c) => c.name === 'Codex')), '4 min ago')
    assert.equal(agentLastUsed(sessions, 'reporting'), '6 min ago')
    // A held message has not reached Deploy Agent yet.
    assert.equal(agentLastUsed(sessions, 'deploy'), '16 min ago')
    assert.equal(agentLastUsed(getSessions({ decisions: { rel: 'approved' }, answered: false }), 'deploy'), '1 min ago')
  })

  it('falls back to a stored time for clients and agents with no session', () => {
    const sessions = getSessions(START)
    assert.equal(agentLastUsed(sessions, 'docs'), '3 days ago')
    assert.equal(agentLastUsed(sessions, 'echo'), 'Never')
    assert.equal(clientLastUsed(sessions, CLIENTS.find((c) => c.name === 'Support desk')), 'Never')
    for (const c of CLIENTS) assert.ok(clientLastUsed(sessions, c), c.name)
  })
})

describe('connect', () => {
  it('points every program at the local gateway with a client token', () => {
    for (const [key, p] of Object.entries(PROGRAMS)) {
      assert.ok(p.snippet.includes('http://localhost:3000/'), key)
      assert.ok(p.snippet.includes('Bearer <client token>'), key)
      assert.ok(p.address.startsWith('http://localhost:3000/'), key)
    }
  })

  it('sends the fields the released API requires', () => {
    // Hybro 0.5 refuses a send without client_request_id; client_label is only for requests without a token.
    const body = JSON.parse(PROGRAMS.api.snippet.match(/--data '([^']*)'/)[1])
    assert.deepEqual(Object.keys(body).sort(), ['agent_id', 'client_request_id', 'text'])
  })

  it('writes valid JSON for the JSON configs', () => {
    assert.equal(JSON.parse(PROGRAMS.cursor.snippet).mcpServers.hybro.url, 'http://localhost:3000/mcp')
    assert.equal(JSON.parse(PROGRAMS.vscode.snippet).servers.hybro.type, 'http')
  })
})

describe('rules', () => {
  it('says when a rule is off and how many messages wait', () => {
    const rows = getRules({ billing: false, deploy: true, echo: true }, 2)
    assert.equal(rows.find((r) => r.agent === 'billing').last, 'Off, so Allow applies')
    assert.equal(rows.find((r) => r.agent === 'deploy').last, '3 asked, 2 waiting')
    const other = rows.at(-1)
    // Most sessions send several messages, so the allowed count passes the session count.
    const sessions = OVERVIEW.cards.find((c) => c.label === 'Sessions')
    assert.ok(Number(other.last.match(/^\d+/)[0]) >= Number(sessions.value), other.last)
    assert.equal(other.agent, null)
    assert.equal(other.action, 'Allow')
  })
})

describe('home page wording', () => {
  const files = ['components/site/home/app-preview.tsx', 'components/site/home/console-data.ts', 'components/site/home/features.tsx', 'components/site/home/group-map.tsx']
  it('uses the console names, not the old ones', () => {
    for (const file of files) {
      const text = readFileSync(join(ROOT, file), 'utf8')
      const old = text.match(/\b(Inbox|[Ss]ubnets?|[Tt]opology|Reject(ed)?|Needs you)\b/)
      assert.equal(old, null, `${file} says "${old?.[0]}"`)
    }
  })
})
