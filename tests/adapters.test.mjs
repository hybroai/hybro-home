// Data behind the A2A Adapter page: the adapter groups, the CLI picker and the terminal demo.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { describe, it } from 'node:test'
import { DEMO_LOG, DEMO_LOOP_TICKS, DEMO_STATIC_TICK, demoFrame } from '../lib/adapter-demo.ts'
import { ADAPTERS, ADAPTER_GROUPS, CLI_AGENTS, adapterDocsPath } from '../lib/adapters.ts'

const read = (file) => fs.readFileSync(path.join(import.meta.dirname, '..', 'content', 'a2a-adapter', file), 'utf8')

describe('ADAPTER_GROUPS', () => {
  it('splits every adapter into agents, frameworks and your own code, each listed once', () => {
    assert.deepEqual(ADAPTER_GROUPS.map((g) => [g.title, g.adapters.length]), [
      ['Agents', 8],
      ['Frameworks and runtimes', 5],
      ['Your own code', 2],
    ])
    assert.equal(new Set(ADAPTERS.map((a) => a.cls)).size, 15)
  })

  it('links each adapter to its own section in the docs', () => {
    const headings = new Set([...read('adapters.mdx').matchAll(/^### (\w+)$/gm)].map(([, cls]) => cls.toLowerCase()))
    for (const { cls } of ADAPTERS) {
      const [page, anchor] = adapterDocsPath(cls).split('#')
      assert.equal(page, '/docs/a2a-adapter/adapters')
      assert.ok(headings.has(anchor), `${cls}: no section #${anchor}`)
    }
  })
})

describe('CLI_AGENTS', () => {
  const docs = read('quick-start.mdx')

  it('offers the seven agents the CLI can start, each with its own logo from the grid', () => {
    assert.equal(CLI_AGENTS.length, 7)
    const agents = ADAPTER_GROUPS[0].adapters.map((a) => a.logo)
    for (const { logo } of CLI_AGENTS) assert.ok(agents.includes(logo), logo)
    assert.equal(new Set(CLI_AGENTS.map((a) => a.logo)).size, 7)
  })

  it('starts each agent with the command and port from the quick start', () => {
    for (const { name, lines } of CLI_AGENTS) {
      const start = lines.map((line) => line.match(/^a2a-adapter \w+ --port \d+/)?.[0]).find(Boolean)
      assert.ok(start, name)
      assert.ok(docs.includes(start), `${start} is not in the quick start`)
    }
  })

  it('uses only options the docs describe', () => {
    const all = docs + read('index.mdx')
    for (const line of CLI_AGENTS.flatMap((a) => a.lines)) {
      for (const [flag] of line.matchAll(/--[a-z-]+/g)) assert.ok(all.includes(flag), flag)
    }
  })

  it('puts the model option on the side of -- that each agent accepts', () => {
    const withModel = (logo) => CLI_AGENTS.find((a) => a.logo === logo).lines.find((line) => line.includes('--model'))
    for (const logo of ['claude', 'antigravity', 'pi']) assert.match(withModel(logo), / -- --model /, logo)
    // omp takes its model from the adapter's own option.
    assert.doesNotMatch(withModel('omp'), / -- /)
  })

  it('shows what DeepSeek needs before it can start', () => {
    const { lines } = CLI_AGENTS.find((a) => a.logo === 'deepseek')
    assert.ok(lines.includes('uv tool install "a2a-adapter[deepseek-harness]"'))
    assert.ok(lines.some((line) => line.startsWith('export DEEPSEEK_API_KEY=')))
    assert.match(lines.at(-1), /^a2a-adapter dsh /)
  })
})

describe('terminal demo', () => {
  it('starts empty, types the command, then shows the card and the log in order', () => {
    assert.deepEqual(demoFrame(0), { typed: 0, card: false, waiting: false, rows: 0 })
    let last = demoFrame(0)
    for (let t = 1; t <= DEMO_STATIC_TICK; t++) {
      const frame = demoFrame(t)
      assert.ok(frame.typed >= last.typed && frame.rows >= last.rows, `tick ${t}`)
      if (frame.card) assert.equal(frame.typed, 1, 'the card waits for the whole command')
      if (frame.rows) assert.ok(frame.card && frame.waiting, 'requests come after the card')
      last = frame
    }
  })

  it('shows the finished screen on the static tick, for reduced motion', () => {
    assert.deepEqual(demoFrame(DEMO_STATIC_TICK), { typed: 1, card: true, waiting: true, rows: DEMO_LOG.length })
  })

  it('plays again after a loop', () => {
    assert.deepEqual(demoFrame(DEMO_LOOP_TICKS), demoFrame(0))
    assert.deepEqual(demoFrame(DEMO_LOOP_TICKS + 60), demoFrame(60))
  })

  it('answers every request it receives', () => {
    const operations = (arrow) => DEMO_LOG.filter((row) => row.arrow === arrow && row.state).map((row) => row.operation)
    assert.deepEqual(operations('→'), operations('←'))
    assert.equal(operations('→').length, 2)
  })
})
