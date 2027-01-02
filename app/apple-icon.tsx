import fs from 'node:fs'
import path from 'node:path'
import { ImageResponse } from 'next/og'

// iOS wants an opaque 180x180 icon; it fills transparency with black.
export const size = { width: 180, height: 180 }
export const contentType = 'image/png'
export const dynamic = 'force-static'

export default function AppleIcon() {
  const mark = `data:image/png;base64,${fs.readFileSync(path.join(process.cwd(), 'public', 'logo-mark.png')).toString('base64')}`
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0a0b0d' }}>
        <img src={mark} width={140} height={140} alt="" />
      </div>
    ),
    size,
  )
}
