import { useId } from 'react'

export const HYBRO_FLAP_PATH = 'M 33 49.5 H 76 L 41.32 88.12 H 33 Z'
export const HYBRO_STEM_PATH =
  'M 0 8.5 A 8.5 8.5 0 0 1 8.5 0 H 29.8 A 4.2 4.2 0 0 1 34 4.2 V 60 C 34 73.5 39 81.5 45.2 83.8 L 41.32 88.12 Q 37.84 92 32.64 92 H 8.5 A 8.5 8.5 0 0 1 0 83.5 Z'

interface LogoMarkProps {
  /** Height in pixels; width scales to the 120:92 mark aspect ratio. */
  size?: number
  className?: string
  hyColor?: string
  broColor?: string
}

/** The folded-ribbon H mark in the two Hybro brand colors. */
export function LogoMark({
  size = 20,
  className,
  hyColor = 'var(--hybro-hy, #39C1D0)',
  broColor = 'var(--hybro-bro, #B375F0)',
}: LogoMarkProps) {
  const gradientId = useId()
  const width = Math.round((size * 120) / 92)
  return (
    <svg
      aria-hidden="true"
      width={width}
      height={size}
      viewBox="0 0 120 92"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={{ height: size, width: 'auto', flexShrink: 0 }}
    >
      <defs>
        <linearGradient id={gradientId} x1="34" y1="68" x2="64" y2="57" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="black" stopOpacity={0.28} />
          <stop offset="35%" stopColor="black" stopOpacity={0.14} />
          <stop offset="72%" stopColor="black" stopOpacity={0.03} />
          <stop offset="100%" stopColor="black" stopOpacity={0} />
        </linearGradient>
      </defs>
      <path d={HYBRO_FLAP_PATH} fill={hyColor} />
      <path d={HYBRO_FLAP_PATH} fill={`url(#${gradientId})`} />
      <path d={HYBRO_STEM_PATH} fill={hyColor} />
      <g transform="rotate(180 60 46)">
        <path d={HYBRO_FLAP_PATH} fill={broColor} />
        <path d={HYBRO_FLAP_PATH} fill={`url(#${gradientId})`} />
        <path d={HYBRO_STEM_PATH} fill={broColor} />
      </g>
    </svg>
  )
}

interface LogoProps {
  className?: string
}

export function Logo({ className }: LogoProps) {
  return (
    <div className={`flex items-center gap-2 -ml-2 ${className ?? ''}`}>
      <LogoMark size={22} />
      <span
        className="font-bold text-2xl leading-none"
        style={{ fontFamily: 'var(--font-space-grotesk), sans-serif' }}
      >
        <span className="hybro-logo-hy">HY</span>
        <span className="hybro-logo-bro">BRO</span>
      </span>
    </div>
  )
}
