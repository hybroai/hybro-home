import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { ADAPTERS } from '../lib/adapters.ts'
import { ADAPTER_FAQ, ADAPTER_FACTS, HOME_FAQ } from '../lib/faqs.ts'

for (const [name, faq] of [['HOME_FAQ', HOME_FAQ], ['ADAPTER_FAQ', ADAPTER_FAQ]]) {
  describe(name, () => {
    it('has five to eight questions', () => {
      assert.ok(faq.length >= 5 && faq.length <= 8, `${faq.length}`)
    })

    it('asks each question once, as a question', () => {
      assert.equal(new Set(faq.map((item) => item.question)).size, faq.length)
      for (const { question } of faq) assert.match(question, /\?$/)
    })

    it('answers in plain text that quotes well on its own', () => {
      for (const { question, answer } of faq) {
        assert.ok(answer.length >= 60 && answer.length <= 420, `${question}: ${answer.length} chars`)
        assert.doesNotMatch(answer, /[`*_[\]<>]/, question)
      }
    })
  })
}

describe('HOME_FAQ', () => {
  it('opens by saying what Hybro is', () => {
    assert.equal(HOME_FAQ[0].question, 'What is Hybro?')
    assert.match(HOME_FAQ[0].answer, /^Hybro is an open-source/)
  })

  it('describes Hybro 0.5: an owner account and client tokens', () => {
    assert.match(HOME_FAQ.map((f) => f.answer).join(' '), /owner account/)
    const mcp = HOME_FAQ.find((f) => f.question === 'How does Hybro work with MCP?').answer
    assert.match(mcp, /client token/)
    // An agent's question goes to the client that sent the work, not to the owner.
    assert.match(mcp, /go back to the client/)
  })
})

describe('ADAPTER_FAQ', () => {
  it('opens by saying what the A2A Adapter is', () => {
    assert.equal(ADAPTER_FAQ[0].question, 'What is the A2A Adapter?')
    assert.match(ADAPTER_FAQ[0].answer, /^The A2A Adapter is an open-source/)
  })

  it('names the A2A Adapter in every question and answer, since each is quoted on its own', () => {
    for (const { question, answer } of ADAPTER_FAQ) {
      assert.match(question, /A2A Adapter/, question)
      assert.match(answer, /A2A Adapter/, question)
    }
  })

  it('names every ready-made adapter in the supported-agents answer', () => {
    const supported = ADAPTER_FAQ.find((item) => item.question.startsWith('Which agents'))
    assert.ok(supported)
    for (const adapter of ADAPTERS.filter((a) => 'logo' in a)) assert.ok(supported.answer.includes(adapter.name), adapter.name)
  })
})

describe('ADAPTER_FACTS', () => {
  it('states the license, Python version and A2A versions', () => {
    const text = ADAPTER_FACTS.map(([label, value]) => `${label} ${value}`).join(' | ')
    assert.match(text, /Apache-2\.0/)
    assert.match(text, /Python 3\.11/)
    assert.match(text, /A2A 1\.0/)
  })
})
