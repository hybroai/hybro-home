import type { Metadata } from 'next'
import { Head } from 'nextra/components'
import { Inter, Space_Grotesk } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import { OG_IMAGE_SIZE, SITE_NAME, SITE_URL, X_HANDLE } from '../lib/seo'

// Docs pages inherit this; the landing pages set their own through pageMetadata.
const SHARE_IMAGE = [{ ...OG_IMAGE_SIZE, url: '/og/hybro.png', alt: 'Hybro: the open-source interoperability engine for AI agents' }]

// Inter for body text, Space Grotesk for headings and the wordmark, on the site and in the docs.
const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })
const spaceGrotesk = Space_Grotesk({ subsets: ['latin'], weight: ['500', '600', '700'], variable: '--font-space-grotesk' })

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: 'Hybro: The Open-Source Interoperability Engine for AI Agents', template: '%s | Hybro' },
  description: 'Connect any agent. Let them work together. Stay in charge of what matters.',
  applicationName: SITE_NAME,
  openGraph: { type: 'website', siteName: SITE_NAME, locale: 'en_US', images: SHARE_IMAGE },
  twitter: { card: 'summary_large_image', site: X_HANDLE, images: SHARE_IMAGE },
  icons: {
    icon: '/favicon.svg',
    // app/apple-icon.tsx; listed here because metadata icons replace the file-based ones.
    apple: '/apple-icon',
  }
}

export default function RootLayout({
  children
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" dir="ltr" className={`${inter.variable} ${spaceGrotesk.variable}`} suppressHydrationWarning>
      <Head
        color={{
          // Dark: the site's cyan, #3DBFCF.
          hue: { light: 192, dark: 187 },
          saturation: { light: 85, dark: 60 },
          lightness: { light: 35, dark: 52 },
        }}
        backgroundColor={{
          light: 'rgb(243,244,246)',
          dark: 'rgb(13,15,18)',
        }}
      />
      <body className={inter.className}>
        {children}
        <Analytics />
      </body>
    </html>
  )
}
