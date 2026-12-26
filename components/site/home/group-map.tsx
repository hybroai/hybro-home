'use client'

import { useRef } from 'react'
import { useFrameLoop } from '../use-tick'
import { AGENTS, GROUPS, GROUP_MAP, isOffline } from './console-data'

// The Groups map from the console, one group lighting up at a time: its links
// flow, a pulse runs out to each online member, and every node drifts on its
// own slow orbit so the map keeps moving between bursts.

const CYCLE = 40
const TRAVEL = 24
// With reduced motion, and on first render: the first group lit, pulses arrived.
const STATIC_TICK = 32

const TEAL = 'hsl(186 62% 52%)'
const EDGE = 'hsl(215 14% 26%)'
const AGENT = 'hsl(215 16% 62%)'
const CANVAS = 'hsl(216 15% 6%)'
const MAX_PULSES = Math.max(...GROUPS.map((g) => g.members.filter((k) => !AGENTS[k].offline).length))

const ease = (x: number) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2)
const offlineAt = (i: number) => isOffline(GROUP_MAP.nodes[i])

/** Everything that moves, at time `rt` in 60 ms ticks. */
function frame(rt: number) {
  const t = Math.floor(rt)
  const eT = t % CYCLE
  // Groups come first in GROUP_MAP.nodes, so a group's index is its node index.
  const active = Math.floor(t / CYCLE) % GROUPS.length
  const members = GROUPS[active].members
  const lit = new Set([active])
  GROUP_MAP.nodes.forEach((n, i) => {
    if (n.kind === 'agent' && members.includes(n.key)) lit.add(i)
  })
  const travel = Math.min(1, eT / TRAVEL)

  const pos = GROUP_MAP.nodes.map((n, i) => {
    const amp = n.kind === 'group' ? 4 : 7
    return {
      x: n.x + Math.sin(rt * 0.045 + i * 1.7) * amp + Math.cos(rt * 0.028 + i * 0.9) * amp * 0.5,
      y: n.y + Math.cos(rt * 0.038 + i * 2.3) * amp + Math.sin(rt * 0.024 + i * 1.3) * amp * 0.5,
    }
  })

  const links = GROUP_MAP.links.map(([i, j]) => {
    const on = i === active
    return {
      x1: pos[i].x.toFixed(1), y1: pos[i].y.toFixed(1), x2: pos[j].x.toFixed(1), y2: pos[j].y.toFixed(1),
      stroke: on ? TEAL : EDGE, width: on ? '1.5' : '1', opacity: on ? '1' : '0.5',
      dash: on ? '5 5' : 'none', offset: on ? (-rt * 0.8).toFixed(1) : '0',
    }
  })

  const p = ease(travel)
  const fade = travel < 1 ? 1 : Math.max(0, 1 - (eT - TRAVEL) / 8)
  const targets = GROUP_MAP.links.filter(([i, j]) => i === active && !offlineAt(j))
  const pulses = Array.from({ length: MAX_PULSES }, (_, k) => {
    if (!targets[k]) return { x: '0', y: '0', opacity: '0' }
    const [i, j] = targets[k]
    return {
      x: (pos[i].x + (pos[j].x - pos[i].x) * p).toFixed(1),
      y: (pos[i].y + (pos[j].y - pos[i].y) * p).toFixed(1),
      opacity: fade.toFixed(2),
    }
  })

  const nodes = GROUP_MAP.nodes.map((n, i) => {
    const group = n.kind === 'group'
    return {
      x: pos[i].x.toFixed(1), y: pos[i].y.toFixed(1), ly: (pos[i].y - (group ? 15 : 13)).toFixed(1),
      fill: group ? TEAL : offlineAt(i) ? 'none' : lit.has(i) && travel >= 1 ? 'hsl(186 40% 72%)' : AGENT,
      ring: i === active ? '1' : '0', opacity: lit.has(i) ? '1' : '0.35',
    }
  })

  const online = members.filter((k) => !AGENTS[k].offline).length
  const label = { group: GROUPS[active].name, meta: `${members.length} agents · ${online} online` }
  return { links, pulses, nodes, label }
}
type Frame = ReturnType<typeof frame>
type Refs = {
  links: (SVGLineElement | null)[]
  pulses: (SVGCircleElement | null)[]
  rings: (SVGCircleElement | null)[]
  dots: (SVGCircleElement | null)[]
  texts: (SVGTextElement | null)[]
  groups: (SVGGElement | null)[]
  group: HTMLSpanElement | null
  meta: HTMLSpanElement | null
}

const set = (el: Element | null, attrs: Record<string, string>) => {
  if (el) for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value)
}

const INITIAL = frame(STATIC_TICK)

/** The Groups map as the bottom of a feature card. */
export function GroupMap() {
  const box = useRef<HTMLDivElement>(null)
  const refs = useRef<Refs>({ links: [], pulses: [], rings: [], dots: [], texts: [], groups: [], group: null, meta: null })

  // Direct DOM updates on every display frame; React renders the first frame only.
  useFrameLoop(box, (rt) => {
    const next: Frame = frame(rt + STATIC_TICK)
    const r = refs.current
    next.links.forEach((l, i) => set(r.links[i], { x1: l.x1, y1: l.y1, x2: l.x2, y2: l.y2, stroke: l.stroke, 'stroke-width': l.width, opacity: l.opacity, 'stroke-dasharray': l.dash, 'stroke-dashoffset': l.offset }))
    next.pulses.forEach((pl, i) => set(r.pulses[i], { cx: pl.x, cy: pl.y, opacity: pl.opacity }))
    next.nodes.forEach((n, i) => {
      set(r.groups[i], { opacity: n.opacity })
      set(r.rings[i], { cx: n.x, cy: n.y, opacity: n.ring })
      set(r.dots[i], { cx: n.x, cy: n.y, fill: n.fill })
      set(r.texts[i], { x: n.x, y: n.ly })
    })
    if (r.group && r.group.textContent !== next.label.group) r.group.textContent = next.label.group
    if (r.meta && r.meta.textContent !== next.label.meta) r.meta.textContent = next.label.meta
  })

  return (
    <div className="feature-demo cx" style={{ background: CANVAS, overflow: 'hidden' }}>
      <div className="cx-demo-head">
        <span className="cx-title cx-title-sm">Groups</span>
        <span className="cx-seg" aria-hidden="true"><span>List</span><span className="on">Map</span></span>
      </div>
      <div ref={box} style={{ position: 'relative', height: 300 }}>
        <svg
          viewBox={`0 0 ${GROUP_MAP.w} ${GROUP_MAP.h}`}
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
          role="img"
          aria-label="Map of the groups. Groups are teal, agents grey, offline agents dashed. Each group lights up as its agents work."
        >
          {INITIAL.links.map((l, i) => (
            <line
              key={i}
              ref={(el) => { refs.current.links[i] = el }}
              x1={l.x1} y1={l.y1} x2={l.x2} y2={l.y2}
              stroke={l.stroke} strokeWidth={l.width} opacity={l.opacity}
              strokeDasharray={l.dash} strokeDashoffset={l.offset} strokeLinecap="round"
            />
          ))}
          {INITIAL.pulses.map((pl, i) => (
            <circle key={i} ref={(el) => { refs.current.pulses[i] = el }} cx={pl.x} cy={pl.y} r="3.5" fill="#7AD6E1" opacity={pl.opacity} />
          ))}
          {GROUP_MAP.nodes.map((n, i) => {
            const group = n.kind === 'group'
            const offline = offlineAt(i)
            const at = INITIAL.nodes[i]
            return (
              <g key={n.name} ref={(el) => { refs.current.groups[i] = el }} opacity={at.opacity}>
                <circle ref={(el) => { refs.current.rings[i] = el }} cx={at.x} cy={at.y} r="11" fill="none" stroke={TEAL} strokeWidth="2" opacity={at.ring} />
                <circle
                  ref={(el) => { refs.current.dots[i] = el }}
                  cx={at.x} cy={at.y} r={group ? 8 : 6} fill={at.fill}
                  stroke={offline ? 'hsl(215 12% 45%)' : 'none'} strokeWidth="1.5" strokeDasharray={offline ? '2 2' : undefined}
                />
                <text
                  ref={(el) => { refs.current.texts[i] = el }}
                  x={at.x} y={at.ly} textAnchor="middle"
                  fontSize={group ? 13 : 11.5} fontWeight={group ? 600 : 400}
                  fill="hsl(210 25% 86%)" stroke={CANVAS} strokeWidth="4" paintOrder="stroke"
                >
                  {n.name}
                </text>
              </g>
            )
          })}
        </svg>
        <div aria-hidden="true" className="cx-map-chip">
          <span style={{ width: 8, height: 8, borderRadius: '50%', background: TEAL }} />
          <span ref={(el) => { refs.current.group = el }} style={{ color: '#E3E6EB', fontWeight: 500 }}>{INITIAL.label.group}</span>
          <span ref={(el) => { refs.current.meta = el }} style={{ color: 'hsl(218 12% 69%)' }}>{INITIAL.label.meta}</span>
        </div>
      </div>
    </div>
  )
}
