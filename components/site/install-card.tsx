'use client'

import { useState } from 'react'
import { TabList } from './tab-list'
import { useCopy } from './use-tick'

export type InstallOption = {
  key: string
  label: string
  /** Commands shown in the card, one per line, each with a shell prompt. */
  lines: string[]
}

/**
 * Install methods as a segmented switch inside one card, with the commands and
 * a Copy button that copies them joined with `&&`. `large` is the hero size.
 */
export function InstallCard({ id, options, large = false }: { id: string; options: InstallOption[]; large?: boolean }) {
  const [index, setIndex] = useState(0)
  const { copied, copy, reset } = useCopy()
  const current = options[index]

  const pick = (next: number) => {
    setIndex(next)
    reset()
  }

  return (
    <div className={`install-card${large ? ' install-card-lg' : ''}`}>
      <div className="install-card-bar">
        <TabList id={id} label="Install method" tabs={options} index={index} onPick={pick} className="install-seg" tabClassName="install-tab" />
      </div>
      <div id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-tab-${current.key}`} className="install-card-body">
        <code className="mono">
          {current.lines.map((line) => (
            <span key={line} style={{ display: 'block' }}>
              <span style={{ color: 'var(--cyan)' }}>$ </span>
              {line}
            </span>
          ))}
        </code>
        <button type="button" className="copy-btn copy-btn-accent" onClick={() => copy(current.lines.join(' && '))} aria-label="Copy the install command">
          <span aria-live="polite">{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
    </div>
  )
}
