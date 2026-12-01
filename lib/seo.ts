// Shared SEO pieces: page metadata, JSON-LD structured data, robots and sitemap.
// Kept free of React and Next runtime imports so the tests can load it directly.
import type { Metadata, MetadataRoute } from 'next'

export const SITE_URL = 'https://hybro.ai'
export const SITE_NAME = 'Hybro'
export const ORG_NAME = 'Hybro AI'
export const X_HANDLE = '@HybroAI'

export const PROFILES = {
  github: 'https://github.com/hybroai',
  x: 'https://x.com/HybroAI',
  linkedin: 'https://www.linkedin.com/company/hybroai',
  discord: 'https://discord.gg/2S5pCKzUmJ',
}

export const OG_IMAGE_SIZE = { width: 1200, height: 630 }

export const absoluteUrl = (path: string) => `${SITE_URL}${path}`

type PageMetadataInput = {
  path: string
  title: string
  description: string
  /** The 1200x630 share image. Set it on every page: page-level openGraph replaces the images a parent segment provides. */
  image: { url: string; alt: string }
  /** Skip the root layout's "%s | Hybro" title template. */
  absoluteTitle?: boolean
}

/** Title, description, canonical URL, Open Graph and Twitter tags for one page. */
export function pageMetadata({ path, title, description, image, absoluteTitle = false }: PageMetadataInput) {
  const images = [{ ...OG_IMAGE_SIZE, url: image.url, alt: image.alt }]
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: { type: 'website', siteName: SITE_NAME, locale: 'en_US', url: absoluteUrl(path), title, description, images },
    twitter: { card: 'summary_large_image', site: X_HANDLE, title, description, images },
  } satisfies Metadata
}

/** JSON for a <script type="application/ld+json">, with < escaped so no value can end the script. */
export function toJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c')
}

export type Faq = { question: string; answer: string }

export function faqJsonLd(items: Faq[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map(({ question, answer }) => ({
      '@type': 'Question',
      name: question,
      acceptedAnswer: { '@type': 'Answer', text: answer },
    })),
  }
}

export function organizationJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${SITE_URL}/#organization`,
    name: ORG_NAME,
    url: SITE_URL,
    logo: absoluteUrl('/logo-256.png'),
    sameAs: [PROFILES.github, PROFILES.x, PROFILES.linkedin, PROFILES.discord],
  }
}

export function websiteJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website`,
    name: SITE_NAME,
    url: SITE_URL,
    publisher: { '@id': `${SITE_URL}/#organization` },
  }
}

export function breadcrumbJsonLd(items: [name: string, path: string][]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: absoluteUrl(path) })),
  }
}

/** Canonical path of a docs page from its [[...mdxPath]] segments. */
export function docsCanonical(segments: string[]): string {
  return ['/docs', ...segments].join('/')
}

export function robotsConfig() {
  return {
    rules: { userAgent: '*', allow: '/', disallow: '/api/' },
    sitemap: absoluteUrl('/sitemap.xml'),
  } satisfies MetadataRoute.Robots
}

/** The two landing pages, then every docs page. */
export function sitemapEntries(docPaths: string[]) {
  return [
    { url: absoluteUrl('/'), changeFrequency: 'weekly' as const, priority: 1 },
    { url: absoluteUrl('/a2a-adapter'), changeFrequency: 'weekly' as const, priority: 0.9 },
    ...docPaths.map((path) => ({ url: absoluteUrl(path), changeFrequency: 'weekly' as const, priority: path === '/docs' ? 0.8 : 0.6 })),
  ] satisfies MetadataRoute.Sitemap
}
