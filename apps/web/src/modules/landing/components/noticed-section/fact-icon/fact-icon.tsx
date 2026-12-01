type FactIconKind = 'switch' | 'statistics' | 'erase'

type FactIconProps = {
  kind: FactIconKind
}

const ICON_SIZE = 18

const ICON_PATHS = {
  switch: (
    <>
      <rect x="3.5" y="8" width="17" height="8" rx="4" />
      <circle cx="7.5" cy="12" r="2" />
    </>
  ),
  statistics: <path d="M5 19V11M10 19V6M15 19v-5M20 19V9" />,
  erase: (
    <>
      <path d="M4.5 7h15" />
      <path d="M9.5 7V5.5A1.5 1.5 0 0 1 11 4h2a1.5 1.5 0 0 1 1.5 1.5V7" />
      <path d="M6.5 7l.85 11.1A1.5 1.5 0 0 0 8.85 19.5h6.3a1.5 1.5 0 0 0 1.5-1.4L17.5 7" />
    </>
  ),
} as const

export const FactIcon = ({ kind }: FactIconProps) => (
  <svg
    width={ICON_SIZE}
    height={ICON_SIZE}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    focusable="false"
  >
    {ICON_PATHS[kind]}
  </svg>
)
