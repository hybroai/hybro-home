// Reads the MDX docs in content/ for the sitemap, llms.txt and llms-full.txt.
import fs from 'node:fs'
import path from 'node:path'
import { SITE_URL } from './seo.ts'

export type Doc = { path: string; title: string; body: string }

/** Every MDX page under contentDir as a /docs URL, in sidebar order: each folder's index first, then its _meta.js order, then the rest alphabetically. */
export function listDocs(contentDir: string): Doc[] {
  const docs: Doc[] = []
  const walk = (dir: string, urlPath: string) => {
    const entries = fs.readdirSync(dir, { withFileTypes: true })
    const files = new Set(entries.filter((e) => e.isFile() && e.name.endsWith('.mdx')).map((e) => e.name.replace(/\.mdx$/, '')))
    const dirs = new Set(entries.filter((e) => e.isDirectory()).map((e) => e.name))
    const order = metaKeys(path.join(dir, '_meta.js'))
    const rank = (name: string) => (name === 'index' ? -1 : order.includes(name) ? order.indexOf(name) : order.length)
    const names = [...new Set([...files, ...dirs])].sort((a, b) => rank(a) - rank(b) || a.localeCompare(b))
    for (const name of names) {
      if (files.has(name)) {
        const body = fs.readFileSync(path.join(dir, `${name}.mdx`), 'utf8')
        docs.push({ path: name === 'index' ? urlPath : `${urlPath}/${name}`, title: firstHeading(body) ?? name, body })
      }
      if (dirs.has(name)) walk(path.join(dir, name), `${urlPath}/${name}`)
    }
  }
  walk(contentDir, '/docs')
  return docs
}

/** The top-level keys of a Nextra _meta.js file, in order; each sits on its own line at two-space indent. */
function metaKeys(file: string): string[] {
  if (!fs.existsSync(file)) return []
  return [...fs.readFileSync(file, 'utf8').matchAll(/^ {2}['"]?([\w-]+)['"]?\s*:/gm)].map((m) => m[1])
}

function firstHeading(body: string): string | undefined {
  return body.match(/^#\s+(.+)$/m)?.[1].trim()
}

/** The llms.txt index (llmstxt.org): what Hybro is, the product pages, and every doc. */
export function buildLlmsTxt(docs: Doc[]): string {
  const section = (prefix: string) =>
    docs.filter((d) => d.path === prefix || d.path.startsWith(`${prefix}/`)).map((d) => `- [${d.title}](${SITE_URL}${d.path})`)
  return [
    '# Hybro',
    '',
    '> Hybro is an open-source (Apache-2.0), self-hosted agent interoperability platform. It connects local and remote A2A agents, runs persistent multi-agent chats, exposes your agents to MCP and REST clients through sessions, and asks a person to approve what matters. The A2A Adapter is its open-source Python package that turns any agent into an A2A server.',
    '',
    'Hybro speaks A2A protocol 1.0 and accepts agents built for A2A 0.3. It runs in one Docker container (amd64 or arm64) that serves the app, the API, an MCP gateway at /mcp, an embedded MongoDB and sample agents.',
    '',
    '## Products',
    '',
    `- [Hybro](${SITE_URL}/): The interoperability engine for AI agents. Install with \`curl -fsSL https://hybro.ai/install.sh | sh\` or \`npm install -g @hybroai/cli\`, then run \`hybro\`.`,
    `- [A2A Adapter](${SITE_URL}/a2a-adapter): Expose Claude Code, Codex, LangGraph, CrewAI, n8n or your own Python code as an A2A server. Install with \`uv tool install a2a-adapter\` or \`pip install a2a-adapter\`.`,
    '',
    '## Hybro docs',
    '',
    ...section('/docs/hybro'),
    '',
    '## A2A Adapter docs',
    '',
    ...section('/docs/a2a-adapter'),
    '',
    '## Hybro Hub docs',
    '',
    ...section('/docs/hybro-hub'),
    '',
    '## Optional',
    '',
    ...docs.filter((d) => !/^\/docs\/(hybro|a2a-adapter|hybro-hub)(\/|$)/.test(d.path)).map((d) => `- [${d.title}](${SITE_URL}${d.path})`),
    `- [Full text of all docs](${SITE_URL}/llms-full.txt)`,
    '- [Hybro on GitHub](https://github.com/hybroai/hybro)',
    '- [A2A Adapter on GitHub](https://github.com/hybroai/a2a-adapter)',
    '- [A2A Adapter on PyPI](https://pypi.org/project/a2a-adapter/)',
    '',
  ].join('\n')
}

/** Every doc's Markdown, each headed by its URL, with MDX import and export lines removed and site links made absolute. */
export function buildLlmsFullTxt(docs: Doc[]): string {
  const parts = docs.map((doc) => `Source: ${SITE_URL}${doc.path}\n\n${absoluteLinks(stripMdxEsm(doc.body)).trim()}\n`)
  return `# Hybro documentation\n\n${parts.join('\n---\n\n')}`
}

function absoluteLinks(body: string): string {
  return body.replace(/\]\(\//g, `](${SITE_URL}/`)
}

function stripMdxEsm(body: string): string {
  let inFence = false
  return body
    .split('\n')
    .filter((line) => {
      if (/^\s*(```|~~~)/.test(line)) inFence = !inFence
      return inFence || !/^(import|export)\s/.test(line)
    })
    .join('\n')
}
