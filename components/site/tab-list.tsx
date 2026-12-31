'use client'

import { type ReactNode, useRef } from 'react'

export type Tab = { key: string; label: string; icon?: ReactNode }

/** Tabs that switch the panel `${id}-panel`. Left and Right arrows move between them. */
export function TabList({ id, label, tabs, index, onPick, className, tabClassName }: {
  id: string
  label: string
  tabs: Tab[]
  index: number
  onPick: (index: number) => void
  className: string
  tabClassName: string
}) {
  const refs = useRef<(HTMLButtonElement | null)[]>([])

  const onKeyDown = (e: React.KeyboardEvent) => {
    const delta = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
    if (!delta) return
    e.preventDefault()
    const next = (index + delta + tabs.length) % tabs.length
    onPick(next)
    refs.current[next]?.focus()
  }

  return (
    <div className={className} role="tablist" aria-label={label} onKeyDown={onKeyDown}>
      {tabs.map((tab, i) => (
        <button
          key={tab.key}
          ref={(el) => { refs.current[i] = el }}
          type="button"
          role="tab"
          id={`${id}-tab-${tab.key}`}
          aria-selected={i === index}
          aria-controls={`${id}-panel`}
          tabIndex={i === index ? 0 : -1}
          onClick={() => onPick(i)}
          className={tabClassName}
        >
          {tab.icon}
          {tab.label}
        </button>
      ))}
    </div>
  )
}
