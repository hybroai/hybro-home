import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { describe, it } from 'node:test'
import { buildLlmsFullTxt, buildLlmsTxt, listDocs } from '../lib/docs.ts'
import {
  SITE_URL,
  breadcrumbJsonLd,
  docsCanonical,
  faqJsonLd,
  organizationJsonLd,
  pageMetadata,
  robotsConfig,
  sitemapEntries,
  toJsonLd,
  websiteJsonLd,
} from '../lib/seo.ts'

const CONTENT_DIR = path.join(import.meta.dirname, '..', 'content')

describe('pageMetadata', () => {
  const image = { url: '/og/a2a-adapter.png', alt: 'A2A Adapter' }
  const meta = pageMetadata({ path: '/a2a-adapter', title: 'A2A Adapter', description: 'Turn any agent into an A2A agent.', image })

  it('sets the canonical URL to the page path', () => {
    assert.equal(meta.alternates.canonical, '/a2a-adapter')
  })

  it('fills Open Graph with the page title, description, absolute URL and site name', () => {
    assert.equal(meta.openGraph.title, 'A2A Adapter')
    assert.equal(meta.openGraph.description, 'Turn any agent into an A2A agent.')
    assert.equal(meta.openGraph.url, `${SITE_URL}/a2a-adapter`)
    assert.equal(meta.openGraph.siteName, 'Hybro')
    assert.equal(meta.openGraph.type, 'website')
  })

  it('uses a large Twitter card from the Hybro account', () => {
    assert.equal(meta.twitter.card, 'summary_large_image')
    assert.equal(meta.twitter.site, '@HybroAI')
    assert.equal(meta.twitter.title, 'A2A Adapter')
  })

  it('sets the share image for Open Graph and Twitter, since page metadata replaces inherited images', () => {
    assert.deepEqual(meta.openGraph.images, [{ url: '/og/a2a-adapter.png', width: 1200, height: 630, alt: 'A2A Adapter' }])
    assert.deepEqual(meta.twitter.images, meta.openGraph.images)
  })

  it('keeps the title template unless the title is absolute', () => {
    assert.equal(meta.title, 'A2A Adapter')
    const home = pageMetadata({ path: '/', title: 'Hybro: home', description: 'x', image, absoluteTitle: true })
    assert.deepEqual(home.title, { absolute: 'Hybro: home' })
    assert.equal(home.openGraph.url, `${SITE_URL}/`)
  })
})

describe('JSON-LD', () => {
  it('escapes < so a value cannot close the script tag', () => {
    const out = toJsonLd({ name: '</script><script>alert(1)</script>' })
    assert.ok(!out.includes('<'))
    assert.deepEqual(JSON.parse(out), { name: '</script><script>alert(1)</script>' })
  })

  it('builds a FAQPage from questions and answers', () => {
    const faq = faqJsonLd([{ question: 'What is Hybro?', answer: 'An engine.' }])
    assert.equal(faq['@context'], 'https://schema.org')
    assert.equal(faq['@type'], 'FAQPage')
    assert.deepEqual(faq.mainEntity, [{ '@type': 'Question', name: 'What is Hybro?', acceptedAnswer: { '@type': 'Answer', text: 'An engine.' } }])
  })

  it('describes the organization with its logo and profiles', () => {
    const org = organizationJsonLd()
    assert.equal(org['@type'], 'Organization')
    assert.equal(org.url, SITE_URL)
    assert.equal(org.logo, `${SITE_URL}/logo-256.png`)
    assert.ok(org.sameAs.includes('https://github.com/hybroai'))
    assert.ok(org.sameAs.includes('https://x.com/HybroAI'))
  })

  it('describes the website', () => {
    const site = websiteJsonLd()
    assert.equal(site['@type'], 'WebSite')
    assert.equal(site.url, SITE_URL)
    assert.equal(site.name, 'Hybro')
  })

  it('builds breadcrumbs with absolute URLs in order', () => {
    const crumbs = breadcrumbJsonLd([['Hybro', '/'], ['A2A Adapter', '/a2a-adapter']])
    assert.equal(crumbs['@type'], 'BreadcrumbList')
    assert.deepEqual(crumbs.itemListElement.map((item) => [item.position, item.name, item.item]), [
      [1, 'Hybro', `${SITE_URL}/`],
      [2, 'A2A Adapter', `${SITE_URL}/a2a-adapter`],
    ])
  })
})

describe('docsCanonical', () => {
  it('maps the docs route segments to a /docs path without a trailing slash', () => {
    assert.equal(docsCanonical([]), '/docs')
    assert.equal(docsCanonical(['a2a-adapter', 'quick-start']), '/docs/a2a-adapter/quick-start')
  })
})

describe('robotsConfig', () => {
  const robots = robotsConfig()

  it('allows every crawler except on the API routes', () => {
    assert.deepEqual(robots.rules, { userAgent: '*', allow: '/', disallow: '/api/' })
  })

  it('points to the sitemap', () => {
    assert.equal(robots.sitemap, `${SITE_URL}/sitemap.xml`)
  })
})

describe('listDocs', () => {
  const docs = listDocs(CONTENT_DIR)
  const byPath = new Map(docs.map((doc) => [doc.path, doc]))

  it('maps every MDX file to its /docs URL', () => {
    assert.ok(byPath.has('/docs'))
    assert.ok(byPath.has('/docs/a2a-adapter'))
    assert.ok(byPath.has('/docs/a2a-adapter/quick-start'))
    assert.ok(byPath.has('/docs/hybro/agent-users/sessions'))
    assert.ok(![...byPath.keys()].some((p) => p.endsWith('/index') || p.endsWith('.mdx')))
  })

  it('takes the title from the first heading', () => {
    assert.equal(byPath.get('/docs/a2a-adapter').title, 'A2A Adapter')
    assert.equal(byPath.get('/docs').title, 'Hybro Documentation')
  })

  it('lists the docs home first and each section index before its pages', () => {
    assert.equal(docs[0].path, '/docs')
    const paths = docs.map((doc) => doc.path)
    assert.ok(paths.indexOf('/docs/a2a-adapter') < paths.indexOf('/docs/a2a-adapter/quick-start'))
  })

  it('follows the sidebar order from each folder\'s _meta.js', () => {
    const paths = docs.map((doc) => doc.path)
    const before = (a, b) => assert.ok(paths.indexOf(a) < paths.indexOf(b), `${a} before ${b}`)
    before('/docs/hybro', '/docs/a2a-adapter')
    before('/docs/a2a-adapter', '/docs/hybro-hub')
    before('/docs/hybro/installation', '/docs/hybro/configuration')
    before('/docs/hybro/configuration', '/docs/hybro/agent-users')
    before('/docs/hybro/agent-users/sessions', '/docs/hybro/agent-developers')
    assert.equal(paths[paths.indexOf('/docs/a2a-adapter') + 1], '/docs/a2a-adapter/quick-start')
  })

  it('lists every MDX file once', () => {
    const mdxCount = fs.readdirSync(CONTENT_DIR, { recursive: true }).filter((f) => String(f).endsWith('.mdx')).length
    assert.equal(docs.length, mdxCount)
    assert.equal(new Set(docs.map((doc) => doc.path)).size, docs.length)
  })

  it('puts pages _meta.js leaves out after the listed ones, and sorts folders without _meta.js alphabetically', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'docs-'))
    try {
      const write = (file, text) => {
        fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true })
        fs.writeFileSync(path.join(dir, file), text)
      }
      write('_meta.js', "export default {\n  zeta: 'Zeta',\n  index: 'Home',\n}\n")
      write('index.mdx', '# Home\n')
      write('alpha.mdx', '# Alpha\n')
      write('zeta.mdx', '# Zeta\n')
      write('plain/index.mdx', '# Plain\n')
      write('plain/b.mdx', '# B\n')
      write('plain/a.mdx', '# A\n')
      assert.deepEqual(listDocs(dir).map((doc) => doc.path), ['/docs', '/docs/zeta', '/docs/alpha', '/docs/plain', '/docs/plain/a', '/docs/plain/b'])
    } finally {
      fs.rmSync(dir, { recursive: true, force: true })
    }
  })
})

describe('sitemapEntries', () => {
  const entries = sitemapEntries(['/docs', '/docs/a2a-adapter'])
  const urls = entries.map((entry) => entry.url)

  it('lists the home page, the A2A Adapter page and the docs as absolute URLs', () => {
    assert.deepEqual(urls, [`${SITE_URL}/`, `${SITE_URL}/a2a-adapter`, `${SITE_URL}/docs`, `${SITE_URL}/docs/a2a-adapter`])
  })

  it('ranks the home page highest', () => {
    assert.equal(entries[0].priority, 1)
    assert.ok(entries.slice(1).every((entry) => entry.priority < 1))
  })
})

describe('llms.txt', () => {
  const docs = listDocs(CONTENT_DIR)
  const txt = buildLlmsTxt(docs)

  it('starts with the site name and a one-line summary', () => {
    const lines = txt.split('\n')
    assert.equal(lines[0], '# Hybro')
    assert.match(lines[2], /^> \S/)
  })

  it('links the two product pages and every doc with an absolute URL', () => {
    assert.ok(txt.includes(`(${SITE_URL}/)`))
    assert.ok(txt.includes(`(${SITE_URL}/a2a-adapter)`))
    for (const doc of docs) assert.ok(txt.includes(`[${doc.title}](${SITE_URL}${doc.path})`), doc.path)
  })

  it('points to the full-text version', () => {
    assert.ok(txt.includes(`${SITE_URL}/llms-full.txt`))
  })
})

describe('llms-full.txt', () => {
  const docs = listDocs(CONTENT_DIR)
  const full = buildLlmsFullTxt(docs)

  it('includes each doc with its source URL', () => {
    for (const doc of docs) assert.ok(full.includes(`Source: ${SITE_URL}${doc.path}`), doc.path)
  })

  it('makes site-relative links absolute so the file reads on its own', () => {
    const fixture = [{ path: '/docs/x', title: 'X', body: '# X\n\nSee [Install](/docs/hybro/installation) and [GitHub](https://github.com/hybroai).' }]
    const out = buildLlmsFullTxt(fixture)
    assert.ok(out.includes(`[Install](${SITE_URL}/docs/hybro/installation)`))
    assert.ok(out.includes('[GitHub](https://github.com/hybroai)'))
  })

  it('drops MDX import and export lines', () => {
    const fixture = [{ path: '/docs/x', title: 'X', body: "import { Callout } from 'nextra/components'\nexport const a = 1\n\n# X\n\nText." }]
    const out = buildLlmsFullTxt(fixture)
    assert.ok(!out.includes('import {'))
    assert.ok(!out.includes('export const'))
    assert.ok(out.includes('Text.'))
  })

  it('keeps import and export lines inside code blocks', () => {
    const fixture = [{ path: '/docs/x', title: 'X', body: '# X\n\n```bash\nexport HYBRO_API_KEY="x"\n```\n\n```python\nimport asyncio\n```' }]
    const out = buildLlmsFullTxt(fixture)
    assert.ok(out.includes('export HYBRO_API_KEY="x"'))
    assert.ok(out.includes('import asyncio'))
  })
})
