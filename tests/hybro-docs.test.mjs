// The Hybro docs must describe the released Hybro (0.5.1): an owner account, client tokens sent
// as Bearer headers, and check rules. These checks catch the 0.4 claims coming back.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { describe, it } from 'node:test'

const DOCS = path.join(import.meta.dirname, '..', 'content', 'hybro')
const read = (file) => fs.readFileSync(path.join(DOCS, file), 'utf8')
const pages = fs.readdirSync(DOCS, { recursive: true }).filter((f) => f.endsWith('.mdx'))

describe('Hybro docs', () => {
  it('make no 0.4 claims', () => {
    const stale = [
      /no authentication/i,
      /\bmock\b/i,
      /local developer identity/i,
      /no sign-in is needed/i,
      /loopback listener only/i,
      /same-host clients only/i,
      /`\/networks`/,
      /`\/access\/\*`/,
      /1024–65535/,
      /\*\*Sessions\*\* when a client/,
    ]
    for (const file of pages) {
      for (const claim of stale) assert.doesNotMatch(read(file), claim, `${file} matches ${claim}`)
    }
  })

  it('keep max_message_length in examples within the limit of 10000', () => {
    for (const file of pages) {
      for (const [, value] of read(file).matchAll(/"max_message_length": (\d+)/g)) assert.ok(Number(value) <= 10000, `${file}: ${value}`)
    }
  })

  it('name Clerk, Redis and --insecure-no-auth only as deprecated or left behind', () => {
    for (const file of pages) {
      for (const line of read(file).split('\n')) {
        if (/clerk|redis|insecure-no-auth/i.test(line)) {
          assert.match(line, /deprecated|ignored|not copied|not migrated/i, `${file}: ${line}`)
        }
      }
    }
  })

  it('give the MCP snippets the client token header, in the shape the app copies', () => {
    const connect = read('agent-developers/connect.mdx')
    assert.ok(
      connect.includes("claude mcp add --transport http hybro http://localhost:3000/mcp --header 'Authorization: Bearer <client token>'"),
      'the Claude Code command',
    )
    assert.ok(connect.includes('"headers": {\n        "Authorization": "Bearer <client token>"\n      }'), 'the mcpServers JSON')
    assert.ok(connect.includes('hybro client create --name'), 'the client command')
  })

  it('list every MCP tool of the release', () => {
    const connect = read('agent-developers/connect.mdx')
    const tools = [
      'list_subnets', 'find_agents', 'get_agent', 'discover_agents', 'send_message', 'list_sessions',
      'check_session', 'answer_question', 'cancel_step', 'close_session', 'delete_session',
    ]
    for (const tool of tools) assert.match(connect, new RegExp('`' + tool + '\\('), tool)
  })

  it('send the token and a client_request_id in the HTTP example, without client_label', () => {
    const connect = read('agent-developers/connect.mdx')
    const example = connect.match(/```bash\ncurl --request POST[^`]*sessions\/messages[^`]*```/)
    assert.ok(example, 'a POST /sessions/messages example')
    assert.match(example[0], /--header 'Authorization: Bearer <client token>'/)
    assert.match(example[0], /"client_request_id"/)
    assert.doesNotMatch(example[0], /client_label/)
    assert.doesNotMatch(connect, /client_label` when opening a session/)
  })

  it('call the session list the Inbox and document check rules', () => {
    assert.match(read('agent-users/sessions.mdx'), /\*\*Inbox\*\*/)
    const rules = read('agent-users/rules.mdx')
    for (const answer of ['Allow', 'Deny', 'Ask']) assert.match(rules, new RegExp(`\\*\\*${answer}\\*\\*`), answer)
    assert.match(read('agent-users/_meta.js'), /rules:/)
  })

  it('link only to pages and headings that exist', () => {
    // Heading ids as github-slugger makes them: lowercase, punctuation dropped, each space a hyphen.
    const slug = (heading) => heading.trim().toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu, '').replace(/ /g, '-')
    const headings = (file) =>
      [...read(file).replace(/^```[\s\S]*?^```/gm, '').matchAll(/^#{1,6} (.+)$/gm)].map(([, h]) => slug(h))
    for (const file of pages) {
      for (const [, page, anchor] of read(file).matchAll(/\]\(\/docs\/hybro(?:\/([\w/-]*?))?\/?(?:#([\w-]+))?\)/g)) {
        const base = page ?? 'index'
        const target = [`${base}.mdx`, `${base}/index.mdx`].find((f) => fs.existsSync(path.join(DOCS, f)))
        assert.ok(target, `${file} links to a missing page /docs/hybro/${base}`)
        if (anchor) assert.ok(headings(target).includes(anchor), `${file} links to a missing heading ${base}#${anchor}`)
      }
      for (const [, anchor] of read(file).matchAll(/\]\(#([\w-]+)\)/g)) {
        assert.ok(headings(file).includes(anchor), `${file} links to a missing heading #${anchor}`)
      }
    }
  })

  it('give the owner account setup link', () => {
    for (const file of ['installation.mdx', 'agent-users/getting-started.mdx']) {
      assert.ok(read(file).includes('`http://localhost:3000/setup#<code>`'), file)
    }
  })
})
