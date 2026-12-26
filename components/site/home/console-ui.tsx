'use client'

import { type Status, STATUS, messageDots } from './console-data'

// Small pieces shared by the console preview and the feature cards.

/** A Lucide icon from one path. */
export function Icon({ d, size = 14, spin, color }: { d: string; size?: number; spin?: boolean; color?: string }) {
  return (
    <svg className={spin ? 'cx-spin' : undefined} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color ?? 'currentColor'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  )
}

/** Status as the console shows it: an icon and coloured text. */
export function StatusLabel({ status, note }: { status: Status; note?: string }) {
  const st = STATUS[status]
  return (
    <span className="cx-st" style={{ color: st.color }}>
      <Icon d={st.icon} spin={status === 'running'} />
      {note ?? st.label}
    </span>
  )
}

/** "Messages sent": one dot per message, joined, with "+N" after six. */
export function MessageDots({ statuses }: { statuses: Status[] }) {
  const { dots, more } = messageDots(statuses)
  return (
    <span className="cx-dots-row" role="img" aria-label={`${statuses.length} ${statuses.length === 1 ? 'message' : 'messages'}`}>
      <span className="cx-dots" aria-hidden="true">
        {dots.map((s, i) => <span key={i} className={`cx-dot cx-dot-${s}`} />)}
      </span>
      {more && <span aria-hidden="true" className="cx-more">{more}</span>}
    </span>
  )
}

