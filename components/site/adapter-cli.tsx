'use client'

import { useState } from 'react'
import { CLI_AGENTS } from '../../lib/adapters'
import { FrameworkLogo } from './agent-mark'
import { TabList } from './tab-list'

const TABS = CLI_AGENTS.map(({ name, logo }) => ({
  key: logo,
  label: name,
  icon: <span aria-hidden="true" style={{ display: 'flex' }}><FrameworkLogo name={logo} size={16} /></span>,
}))

/** Agent picker for the CLI card: shows the commands that start the chosen agent. */
export function AdapterCli() {
  const [index, setIndex] = useState(0)
  const agent = CLI_AGENTS[index]
  return (
    <>
      <TabList id="adapter-cli" label="Agent" tabs={TABS} index={index} onPick={setIndex} className="agent-tabs" tabClassName="agent-tab" />
      <div id="adapter-cli-panel" role="tabpanel" tabIndex={0} aria-labelledby={`adapter-cli-tab-${agent.logo}`} className="mono code-block" style={{ minHeight: 168 }}>
        {agent.lines.map((line, i) => {
          if (!line) return <div key={i} style={{ height: 12 }} />
          if (line.startsWith('#')) return <div key={i} style={{ color: 'var(--faint)' }}>{line}</div>
          return <div key={i}><span style={{ color: 'var(--cyan)' }}>$ </span>{line}</div>
        })}
      </div>
    </>
  )
}
