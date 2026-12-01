import path from 'node:path'
import type { MetadataRoute } from 'next'
import { listDocs } from '../lib/docs'
import { sitemapEntries } from '../lib/seo'

export default function sitemap(): MetadataRoute.Sitemap {
  return sitemapEntries(listDocs(path.join(process.cwd(), 'content')).map((doc) => doc.path))
}
