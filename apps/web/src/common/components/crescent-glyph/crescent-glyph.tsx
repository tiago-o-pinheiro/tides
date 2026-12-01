type CrescentGlyphProps = {
  maskId: string
}

export const CrescentGlyph = ({ maskId }: CrescentGlyphProps) => (
  <svg viewBox="0 0 40 40" width="100%" height="100%" aria-hidden="true" focusable="false">
    <defs>
      <mask id={maskId}>
        <rect width="40" height="40" fill="#fff" />
        <circle cx="14" cy="20" r="14" fill="#000" />
      </mask>
    </defs>
    <circle
      cx="20"
      cy="20"
      r="14"
      fill="none"
      stroke="var(--hairline-wordmark)"
      strokeWidth="0.75"
    />
    <circle cx="20" cy="20" r="14" fill="var(--sage-ink)" mask={`url(#${maskId})`} />
  </svg>
)
