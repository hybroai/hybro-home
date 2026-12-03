// The A2A Adapter docs are served to answer engines through /llms.txt, so they must agree with
// the adapter grid and FAQ (lib/adapters.ts) instead of drifting behind them.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { describe, it } from 'node:test'
import { ADAPTERS } from '../lib/adapters.ts'

const CONTENT = path.join(import.meta.dirname, '..', 'content')
const read = (file) => fs.readFileSync(path.join(CONTENT, file), 'utf8')

describe('A2A Adapter docs', () => {
  it('list every adapter on the site in the overview table and the Adapters page', () => {
    for (const file of ['a2a-adapter/index.mdx', 'a2a-adapter/adapters.mdx']) {
      const text = read(file)
      for (const { cls } of ADAPTERS) assert.match(text, new RegExp(`\\b${cls}\\b`), `${file} is missing ${cls}`)
    }
  })

  it('name every ready-made adapter in the docs home and the build guide', () => {
    for (const file of ['index.mdx', 'hybro/agent-developers/build-a2a-agent.mdx']) {
      const text = read(file)
      for (const { name } of ADAPTERS.filter((a) => 'logo' in a)) {
        const short = name.replace(/ (Agent|CLI)$/, '')
        // Names can hold regex characters, as in "omp (oh-my-pi)", and end in one.
        const escaped = short.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
        assert.match(text, new RegExp(`(?<!\\w)${escaped}(?!\\w)`), `${file} is missing ${short}`)
      }
    }
  })

  it('give each adapter the same streaming support in the overview table as on the site', () => {
    const rows = new Map(
      [...read('a2a-adapter/index.mdx').matchAll(/^\|[^|]*\| `(\w+)` \| (Yes|No|Optional) \|$/gm)].map(([, cls, s]) => [cls, s.toLowerCase()]),
    )
    for (const { cls, streaming } of ADAPTERS) assert.equal(rows.get(cls), streaming, cls)
  })

  it('do not pin a release series that will go stale', () => {
    for (const file of fs.readdirSync(path.join(CONTENT, 'a2a-adapter')).filter((f) => f.endsWith('.mdx'))) {
      assert.doesNotMatch(read(`a2a-adapter/${file}`), /\b0\.\d+\.x\b/, file)
    }
  })
})
