// Sample data for the interactive console on the home page. The names and wording
// follow the new Hybro console design; the colours are the site's own.

export type Status = 'approval' | 'answer' | 'running' | 'client' | 'completed' | 'failed' | 'denied' | 'refused'

// Lucide icon paths, drawn with a 2px stroke on a 24px grid.
export const ICON = {
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',
  ask: 'M7.9 20A9 9 0 1 0 4 16.1L2 22zM9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01',
  spin: 'M21 12a9 9 0 1 1-6.22-8.56',
  done: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM8.5 12l2.5 2.5 4.5-5',
  failed: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM15 9l-6 6M9 9l6 6',
  ban: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM5.6 5.6l12.8 12.8',
  off: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM8 12h8',
}

const AMBER = '#E3A23B'
const CYAN = '#3DBFCF'
const GREEN = '#4ADE80'
export const MUTED = '#8C929C'

export const STATUS: Record<Status, { label: string; color: string; icon: string }> = {
  approval: { label: 'Needs approval', color: AMBER, icon: ICON.clock },
  answer: { label: 'Needs your answer', color: AMBER, icon: ICON.ask },
  running: { label: 'Running', color: CYAN, icon: ICON.spin },
  client: { label: 'Waiting on client', color: '#B385F0', icon: ICON.ask },
  completed: { label: 'Completed', color: GREEN, icon: ICON.done },
  failed: { label: 'Failed', color: '#F87171', icon: ICON.failed },
  denied: { label: 'Denied by a rule', color: MUTED, icon: ICON.ban },
  refused: { label: 'Refused by you', color: MUTED, icon: ICON.ban },
}

// ---------- Agents and groups ----------

export type AgentKey = 'build' | 'test' | 'security' | 'deploy' | 'coding' | 'reporting' | 'billing' | 'diagnostics' | 'echo' | 'docs'
// `lastUsed` is only for agents with no session in Sessions; agentLastUsed reads the rest.
export type ConsoleAgent = { name: string; does: string; origin: string; lastUsed: string; img: string; offline?: boolean }

const agent = (key: AgentKey, name: string, does: string, origin: string, lastUsed = 'Never', offline?: boolean): ConsoleAgent => ({
  name, does, origin, lastUsed, img: `/avatars/${key}.svg`, ...(offline ? { offline } : {}),
})

export const AGENTS: Record<AgentKey, ConsoleAgent> = {
  build: agent('build', 'Build Agent', 'Builds the application and signs the release files.', 'Remote'),
  test: agent('test', 'Test Agent', 'Runs browser tests and integration tests.', 'Remote'),
  security: agent('security', 'Security Agent', 'Reviews dependencies and points out risky changes.', 'Remote'),
  deploy: agent('deploy', 'Deploy Agent', 'Puts a build on staging or production.', 'Remote'),
  coding: agent('coding', 'Coding Agent', 'Reviews changes and suggests code fixes.', 'Remote'),
  reporting: agent('reporting', 'Reporting Agent', 'Turns project data into short reports.', 'Remote'),
  billing: agent('billing', 'Billing Agent', 'Compares invoices and keeps billing records in sync.', 'Remote'),
  diagnostics: agent('diagnostics', 'Diagnostics Agent', 'Checks services, logs and response times.', 'Local'),
  echo: agent('echo', 'Echo Agent', 'Sends your message back. Useful for testing a client.', 'Comes with Hybro'),
  docs: agent('docs', 'Docs Agent', 'Answers questions from your documentation.', 'Remote', '3 days ago', true),
}

export const GROUPS: { name: string; members: AgentKey[]; usedBy: string }[] = [
  { name: 'Engineering', members: ['build', 'test', 'security', 'coding'], usedBy: 'GitHub Actions, Codex' },
  { name: 'Operations', members: ['deploy', 'diagnostics'], usedBy: 'Ops CLI' },
  { name: 'Finance', members: ['reporting', 'billing'], usedBy: 'Billing worker' },
]

export const groupsOf = (key: AgentKey) => GROUPS.filter((g) => g.members.includes(key)).map((g) => g.name).join(', ') || '—'

export type MapNode = { kind: 'group'; name: string; x: number; y: number } | { kind: 'agent'; key: AgentKey; name: string; x: number; y: number }

const GROUP_AT: [number, number][] = [[200, 170], [470, 125], [445, 270]]
const AGENT_AT: Record<AgentKey, [number, number]> = {
  build: [90, 100], test: [95, 245], security: [245, 62], coding: [290, 262], deploy: [575, 70],
  diagnostics: [580, 190], reporting: [360, 322], billing: [560, 320], echo: [360, 175], docs: [190, 305],
}

/** The Groups map: groups in a fixed layout, each linked to its members. Same layout in the console and the feature card. */
export const GROUP_MAP = (() => {
  const nodes: MapNode[] = [
    ...GROUPS.map((g, i): MapNode => ({ kind: 'group', name: g.name, x: GROUP_AT[i][0], y: GROUP_AT[i][1] })),
    ...(Object.keys(AGENT_AT) as AgentKey[]).map((key): MapNode => ({ kind: 'agent', key, name: AGENTS[key].name, x: AGENT_AT[key][0], y: AGENT_AT[key][1] })),
  ]
  const links: [number, number][] = GROUPS.flatMap((g, gi) => g.members.map((key): [number, number] => [gi, nodes.findIndex((n) => n.kind === 'agent' && n.key === key)]))
  return { w: 640, h: 360, nodes, links }
})()

export const isOffline = (n: MapNode) => n.kind === 'agent' && !!AGENTS[n.key].offline

// ---------- Sessions ----------

export type HeldId = 'rel' | 'stg'
export type Decision = 'approved' | 'refused'
export type ConsoleState = { decisions: Partial<Record<HeldId, Decision>>; answered: boolean }

export type Message = { agent: AgentKey; status: Status; text: string; reply: string; took: string; files: string[]; ask: string }
export type Session = { id: string; title: string; client: string; status: Status; ago: string; messages: Message[] }

const msg = (agentKey: AgentKey, status: Status, text: string, reply = '', took = '', files: string[] = [], ask = ''): Message => ({ agent: agentKey, status, text, reply, took, files, ask })

export const RELEASE_NOTES_TITLE = 'Draft release notes for checkout v2.8.1'
export const RELEASE_QUESTION = 'Who will read these notes: your customers, or your own team?'
export const RELEASE_NOTES = ['Loads the checkout page faster on mobile', 'Checks addresses more strictly at checkout', 'Signed build, all 148 tests passed']

const held = (state: ConsoleState, id: HeldId): Status => {
  const d = state.decisions[id]
  return d === 'approved' ? 'running' : d === 'refused' ? 'refused' : 'approval'
}

/** The sessions, newest first. The two held messages and the release-notes question follow the visitor's answers. */
export function getSessions(state: ConsoleState): Session[] {
  const rel = held(state, 'rel')
  const stg = held(state, 'stg')
  const notes: Status = state.answered ? 'completed' : 'answer'
  return [
    { id: 'rel', title: 'Release checkout v2.8.1', client: 'GitHub Actions', status: rel, ago: '1 min ago', messages: [
      msg('build', 'completed', 'Build checkout v2.8.1 from the release branch and sign the files.', 'Built checkout v2.8.1 from the release branch. The signed build is ready.', '42 s', ['release-manifest.json']),
      msg('test', 'completed', 'Run the integration tests against checkout v2.8.1.', 'All 148 tests passed.', '1 min 7 s', ['test-report.html']),
      msg('security', 'completed', 'Scan the dependencies of this release before it goes out.', 'No critical or high findings.', '22 s'),
      msg('deploy', rel, 'Deploy checkout v2.8.1 to production in us-west-2. Use the signed build from this release.'),
    ] },
    { id: 'login', title: 'Fix the login redirect loop', client: 'Claude Code', status: 'running', ago: '2 min ago', messages: [
      msg('diagnostics', 'completed', 'Find where the login redirect loop starts.', 'The session cookie is dropped on the second redirect.', '21 s'),
      msg('coding', 'completed', 'Keep the session cookie across the login redirect.', 'Changed two files. The cookie now uses SameSite=Lax.', '1 min 14 s', ['login-fix.patch']),
      msg('test', 'running', 'Check the redirect fix in Chrome and Safari.'),
    ] },
    { id: 'pr482', title: 'Review pull request 482', client: 'Codex', status: 'completed', ago: '4 min ago', messages: [
      msg('coding', 'completed', 'Review pull request 482 for mistakes in the new login flow.', 'Two comments, both minor. Nothing blocks the merge.', '34 s'),
      msg('security', 'completed', 'Check pull request 482 for new risky dependencies.', 'No new dependencies.', '22 s'),
    ] },
    { id: 'billing', title: 'Sync billing records', client: 'Billing worker', status: 'failed', ago: '6 min ago', messages: [
      msg('reporting', 'completed', 'List the invoices that arrived since yesterday.', '64 invoices, 3 of them corrections.', '33 s', ['new-invoices.csv']),
      msg('billing', 'failed', 'Sync these 64 invoices with the accounting system.', 'The invoice service did not answer within 30 seconds. No records were written.', '30 s'),
    ] },
    { id: 'notes', title: RELEASE_NOTES_TITLE, client: 'Hybro Chat', status: notes, ago: '9 min ago', messages: [
      msg('reporting', notes, 'Draft release notes for checkout v2.8.1.', state.answered ? RELEASE_NOTES.join('\n') : '', '28 s', [], RELEASE_QUESTION),
    ] },
    { id: 'stg', title: 'Restart the staging services', client: 'Ops CLI', status: stg, ago: '12 min ago', messages: [
      msg('diagnostics', 'completed', 'Is anything using staging right now?', 'No active users. Two idle background jobs.', '14 s'),
      msg('deploy', stg, 'Restart the staging API and worker services so the new configuration applies.'),
    ] },
    { id: 'pr485', title: 'Run browser tests for pull request 485', client: 'GitHub Actions', status: 'running', ago: '16 min ago', messages: [
      msg('build', 'completed', 'Build pull request 485.', 'Build finished.', '40 s'),
      msg('deploy', 'completed', 'Put the build of pull request 485 on a preview server.', 'The build is on the preview server.', '36 s'),
      msg('test', 'running', 'Test the new checkout on desktop and mobile.'),
    ] },
    { id: 'api', title: 'Check API response times', client: 'Ops CLI', status: 'completed', ago: '21 min ago', messages: [
      msg('diagnostics', 'completed', 'Check the slowest 5% of requests on the public API.', '142 ms, down from 160 ms yesterday.', '12 s'),
    ] },
    { id: 'guide', title: 'Write the onboarding guide', client: 'Claude Code', status: 'client', ago: '27 min ago', messages: [
      msg('coding', 'completed', 'List the setup steps a new developer needs.', 'Seven steps, from cloning to the first test run.', '26 s'),
      msg('reporting', 'client', 'Turn the seven steps into an onboarding guide.', '', '', [], 'Who is the guide for: new team members, or open source contributors?'),
    ] },
    { id: 'py313', title: 'Upgrade every service to Python 3.13', client: 'Codex', status: 'completed', ago: '52 min ago', messages: Array.from({ length: 16 }, (_, i) =>
      i === 15
        ? msg('test', 'completed', 'Run the integration tests for the 14 upgraded services.', 'All tests passed.', '58 s')
        : msg('coding', i === 9 ? 'failed' : 'completed', `Upgrade service ${i + 1} of 15 to Python 3.13.`, i === 9 ? 'One dependency has no 3.13 version yet. The service stays on 3.12.' : 'Upgraded. The tests pass.', `${24 + ((i * 7) % 19)} s`)
    ) },
    { id: 'echo', title: 'Test the connection after the upgrade', client: 'Ops CLI', status: 'denied', ago: '1 h ago', messages: [
      msg('echo', 'denied', 'Echo: hello from Ops CLI.'),
    ] },
  ]
}

/** What the session panel says under a message that has no reply. */
export function messageNote(m: Message): string {
  if (m.ask) return `${AGENTS[m.agent].name} asked: ${m.ask}`
  if (m.status === 'approval') return `Waits for your approval. A rule holds messages to ${AGENTS[m.agent].name}.`
  if (m.status === 'running') return 'Working on it…'
  if (m.status === 'denied') return `A rule denies every message to ${AGENTS[m.agent].name}, so it never saw this.`
  if (m.status === 'refused') return `You refused this message, so ${AGENTS[m.agent].name} never saw it.`
  return ''
}

/** "Messages sent": a dot per message, at most six, then "+N". */
export function messageDots(statuses: Status[]): { dots: Status[]; more: string } {
  return { dots: statuses.slice(0, 6), more: statuses.length > 6 ? `+${statuses.length - 6}` : '' }
}

// ---------- Notifications ----------

/** The sessions whose last message waits for the visitor's approval. */
export const getApprovals = (state: ConsoleState): Session[] => getSessions(state).filter((s) => s.status === 'approval')

/** The visitor's decisions so far, one line each. */
export function getDecided(state: ConsoleState): string[] {
  const sessions = getSessions(state)
  const lines = (Object.entries(state.decisions) as [HeldId, Decision][]).map(
    ([id, d]) => `${d === 'approved' ? 'Approved' : 'Refused'}: ${sessions.find((s) => s.id === id)?.title}`,
  )
  return state.answered ? [...lines, `Answered: ${RELEASE_NOTES_TITLE}`] : lines
}

const delivered = (m: Message) => m.status !== 'approval' && m.status !== 'refused' && m.status !== 'denied'

/** The newest session in which a message reached the agent. */
export const newestSession = (sessions: Session[], key: AgentKey) => sessions.find((s) => s.messages.some((m) => m.agent === key && delivered(m)))

/** When an agent last got a message: its newest session, else the stored time. */
export const agentLastUsed = (sessions: Session[], key: AgentKey) => newestSession(sessions, key)?.ago ?? AGENTS[key].lastUsed

export const notificationCount = (state: ConsoleState) => getApprovals(state).length + (state.answered ? 0 : 1)

// ---------- Clients ----------

type ClientStatus = 'active' | 'fresh' | 'revoked'
export const CLIENT_STATUS: Record<ClientStatus, { label: string; color: string; icon: string }> = {
  active: { label: 'Active', color: GREEN, icon: ICON.done },
  fresh: { label: 'Not connected yet', color: MUTED, icon: ICON.off },
  revoked: { label: 'Revoked', color: MUTED, icon: ICON.ban },
}

// `lastUsed` is only for clients with no session in Sessions; clientLastUsed reads the rest.
export type Client = { name: string; status: ClientStatus; via: string; sessions: number; lastUsed?: string; created: string }
export const CLIENTS: Client[] = [
  { name: 'GitHub Actions', status: 'active', via: 'HTTP API', sessions: 52, created: 'Nov 28' },
  { name: 'Claude Code', status: 'active', via: 'MCP', sessions: 44, created: 'Dec 2' },
  { name: 'Codex', status: 'active', via: 'MCP', sessions: 23, created: 'Dec 9' },
  { name: 'Billing worker', status: 'active', via: 'HTTP API', sessions: 19, created: 'Dec 11' },
  { name: 'Ops CLI', status: 'active', via: 'HTTP API', sessions: 14, created: 'Dec 14' },
  { name: 'Support desk', status: 'fresh', via: '—', sessions: 0, created: 'Dec 24' },
  { name: 'Old laptop', status: 'revoked', via: 'MCP', sessions: 6, lastUsed: 'Dec 3', created: 'Nov 20' },
  { name: 'Hybro Chat', status: 'active', via: 'Built in', sessions: 9, created: 'With Hybro' },
]

/** When a client last sent a message: its newest session, else the stored time. */
export const clientLastUsed = (sessions: Session[], c: Client) => sessions.find((s) => s.client === c.name)?.ago ?? c.lastUsed ?? 'Never'

// ---------- Overview ----------

const agentList = Object.values(AGENTS)
const offlineCount = agentList.filter((a) => a.offline).length
// Sessions a day for the last 30 days, oldest first; quieter at weekends.
const DAY_TOTALS = [3, 6, 8, 7, 6, 7, 3, 2, 7, 5, 8, 6, 8, 2, 1, 8, 6, 8, 7, 6, 1, 3, 8, 7, 5, 7, 6, 3, 2, 11]
const FAILED_DAYS = [3, 8, 15, 17, 20, 24, 29]

export const OVERVIEW = {
  cards: [
    { label: 'Sessions', value: String(CLIENTS.reduce((n, c) => n + c.sessions, 0)), sub: 'In the last 30 days', view: 'sessions' as const },
    { label: 'Error rate', value: '4.4%', sub: '7 of 159 finished sessions', view: 'sessions' as const },
    { label: 'Agents', value: String(agentList.length), sub: `${agentList.length - offlineCount} online, ${offlineCount} offline`, view: 'agents' as const },
  ],
  bars: DAY_TOTALS.map((total, i) => ({ total, failed: FAILED_DAYS.includes(i) ? 1 : 0 })),
  // The busiest agents. The table shows each one's newest session from Sessions.
  agents: [
    { agent: 'test' as AgentKey, sessions: 58, rate: '3.4%' },
    { agent: 'coding' as AgentKey, sessions: 41, rate: '2.4%' },
    { agent: 'build' as AgentKey, sessions: 37, rate: '0%' },
    { agent: 'billing' as AgentKey, sessions: 22, rate: '9.1%' },
  ],
}
// ---------- Connect ----------

const ADDR = 'http://localhost:3000'
const TOKEN = '<client token>'

export type ProgramKey = 'claude' | 'cursor' | 'codex' | 'vscode' | 'api'
export const PROGRAMS: Record<ProgramKey, { label: string; heading: string; hint: string; address: string; snippet: string }> = {
  claude: { label: 'Claude Code', heading: 'Add Hybro to Claude Code', hint: 'Run this in a terminal', address: `${ADDR}/mcp`,
    snippet: `claude mcp add --transport http hybro ${ADDR}/mcp \\\n  --header 'Authorization: Bearer ${TOKEN}'` },
  cursor: { label: 'Cursor', heading: 'Add Hybro to Cursor', hint: 'Add this to .cursor/mcp.json', address: `${ADDR}/mcp`,
    snippet: JSON.stringify({ mcpServers: { hybro: { url: `${ADDR}/mcp`, headers: { Authorization: `Bearer ${TOKEN}` } } } }, null, 2) },
  codex: { label: 'Codex', heading: 'Add Hybro to Codex', hint: 'Add this to ~/.codex/config.toml', address: `${ADDR}/mcp`,
    snippet: `[mcp_servers.hybro]\nurl = "${ADDR}/mcp"\nhttp_headers = { Authorization = "Bearer ${TOKEN}" }` },
  vscode: { label: 'VS Code', heading: 'Add Hybro to VS Code', hint: 'Add this to .vscode/mcp.json', address: `${ADDR}/mcp`,
    snippet: JSON.stringify({ servers: { hybro: { type: 'http', url: `${ADDR}/mcp`, headers: { Authorization: `Bearer ${TOKEN}` } } } }, null, 2) },
  api: { label: 'HTTP API', heading: 'Send a message', hint: 'Start a session with one request', address: `${ADDR}/api/v1`,
    snippet: `curl --request POST \\\n  '${ADDR}/api/v1/sessions/messages' \\\n  --header 'Authorization: Bearer ${TOKEN}' \\\n  --header 'Content-Type: application/json' \\\n  --data '{"agent_id": "<agent_id>", "text": "Run the integration tests", "client_request_id": "<unique id>"}'` },
}

export const MCP_TOOLS: [string, string][] = [
  ['find_agents', 'Find the agents that fit a task'],
  ['get_agent', 'Read what an agent can do before choosing it'],
  ['send_message', 'Give a task to an agent, or continue one'],
  ['check_session', 'See whether the agent is done, or the message waits for your approval'],
]
export const API_ENDPOINTS: [string, string][] = [
  ['GET /agents/search', 'Find the agents that fit a task'],
  ['POST /sessions/messages', 'Start a session with a message'],
  ['GET /sessions/<id>', 'See the state and the replies'],
]

// ---------- Rules ----------

export type RuleKey = 'billing' | 'deploy' | 'echo'
export type RuleRow = { agent: RuleKey | null; action: string; last: string }

/** The rules table. `waiting` is how many messages to Deploy Agent still wait. */
export function getRules(on: Record<RuleKey, boolean>, waiting: number): RuleRow[] {
  const rows: [RuleKey, string, string][] = [
    ['billing', 'Ask me first', 'None since it was turned on'],
    ['deploy', 'Ask me first', `3 asked, ${waiting} waiting`],
    ['echo', 'Deny', '1 denied'],
  ]
  return [
    ...rows.map(([key, action, last]) => ({ agent: key, action, last: on[key] ? last : 'Off, so Allow applies' })),
    { agent: null, action: 'Allow', last: '512 allowed' },
  ]
}
