// The terminal demo on the A2A Adapter page: when each part of the screen appears, in 100 ms ticks.
// The log follows what the adapter prints, without its context and task ID columns.

export type DemoLogRow = {
  at: number
  time: string
  arrow: '←' | '·' | '→'
  operation: string
  state?: 'submitted' | 'working' | 'completed'
  elapsed?: string
  detail?: string
}

export const DEMO_COMMAND = 'a2a-adapter claude --port 9010'
export const DEMO_LOOP_TICKS = 175
/** A tick on which everything is shown: the still frame for reduced motion. */
export const DEMO_STATIC_TICK = 170

const TYPE_START = 6
const TYPE_END = 22
const CARD_AT = 26
const WAITING_AT = 29

export const DEMO_LOG: DemoLogRow[] = [
  { at: 41, time: '10:24:05', arrow: '←', operation: 'agent-card', elapsed: '1ms', detail: 'GET /.well-known/agent-card.json' },
  { at: 52, time: '10:24:06', arrow: '←', operation: 'message/stream', state: 'submitted', detail: '"Run the tests"' },
  { at: 56, time: '10:24:06', arrow: '·', operation: 'status', state: 'working', elapsed: '0ms' },
  { at: 83, time: '10:24:09', arrow: '→', operation: 'message/stream', state: 'completed', elapsed: '2.7s', detail: '1 chunk · "All 42 tests pass."' },
  { at: 98, time: '10:24:10', arrow: '←', operation: 'message/send', state: 'submitted', detail: '"Fix the flaky login test"' },
  { at: 102, time: '10:24:10', arrow: '·', operation: 'status', state: 'working', elapsed: '0ms' },
  { at: 134, time: '10:24:14', arrow: '→', operation: 'message/send', state: 'completed', elapsed: '3.2s', detail: '1 chunk · "Fixed: a missing await."' },
]

/** What the terminal shows on a tick: how much of the command is typed (0 to 1), and which parts are visible. */
export function demoFrame(tick: number): { typed: number; card: boolean; waiting: boolean; rows: number } {
  const t = tick % DEMO_LOOP_TICKS
  return {
    typed: Math.min(1, Math.max(0, (t - TYPE_START) / (TYPE_END - TYPE_START))),
    card: t >= CARD_AT,
    waiting: t >= WAITING_AT,
    rows: DEMO_LOG.filter((row) => t >= row.at).length,
  }
}
