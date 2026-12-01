import type { ReactNode } from 'react'
import './icon.css'

const crescent = <path d="M16.5 3.5a9 9 0 1 0 4 11.7 7 7 0 0 1-4-11.7Z" />

const ICON_PATHS = {
  overview: (
    <>
      <path d="M3 10.5c2-2.4 4-2.4 6 0s4 2.4 6 0 4-2.4 6 0" />
      <path d="M3 17h18" />
    </>
  ),
  growth: (
    <>
      <path d="M3 17l6-6 4 4 7-8" />
      <path d="M15 7h5v5" />
    </>
  ),
  retention: (
    <>
      <path d="M9 14L4 9l5-5" />
      <path d="M4 9h10a6 6 0 0 1 0 12h-3" />
    </>
  ),
  engagement: <path d="M3 12h4l3-7 4 14 3-7h4" />,
  'mood-sky': crescent,
  crescent,
  features: (
    <>
      <path d="M8 7h8a5 5 0 0 1 0 10H8A5 5 0 0 1 8 7Z" />
      <circle cx="16" cy="12" r="2.5" />
    </>
  ),
  ai: (
    <>
      <path d="M12 4l9 4.5-9 4.5-9-4.5Z" />
      <path d="M3 12.5l9 4.5 9-4.5" />
      <path d="M3 16.5l9 4.5 9-4.5" />
    </>
  ),
  clients: (
    <>
      <rect x="7" y="3" width="10" height="18" rx="2" />
      <path d="M11 18h2" />
    </>
  ),
  users: (
    <>
      <circle cx="12" cy="8" r="3.5" />
      <path d="M5 20c1.2-3.5 4-5 7-5s5.8 1.5 7 5" />
    </>
  ),
  flags: (
    <>
      <path d="M5 21V4" />
      <path d="M5 4h11l-2 4 2 4H5" />
    </>
  ),
  refresh: (
    <>
      <path d="M19.5 10A8 8 0 0 0 5.7 6.1L4 8" />
      <path d="M4 4v4h4" />
      <path d="M4.5 14a8 8 0 0 0 13.8 3.9L20 16" />
      <path d="M20 20v-4h-4" />
    </>
  ),
  lock: (
    <>
      <rect x="5" y="11" width="14" height="9" rx="2" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="6" />
      <path d="M20 20l-4.5-4.5" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="8" />
      <path d="M12 8v4l3 2" />
    </>
  ),
  'chevron-up': <path d="M6 15l6-6 6 6" />,
  'chevron-down': <path d="M6 9l6 6 6-6" />,
} satisfies Record<string, ReactNode>

export type IconName = keyof typeof ICON_PATHS

export type IconSize = 'nav' | 'inline' | 'small' | 'mark' | 'mark-large'

interface IconProps {
  name: IconName
  size?: IconSize
  label?: string
}

export const Icon = ({ name, size = 'inline', label }: IconProps) => (
  <svg
    className={`icon icon--${size}`}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.6}
    strokeLinecap="round"
    strokeLinejoin="round"
    role={label ? 'img' : undefined}
    aria-label={label}
    aria-hidden={label ? undefined : true}
    focusable="false"
  >
    {ICON_PATHS[name]}
  </svg>
)
