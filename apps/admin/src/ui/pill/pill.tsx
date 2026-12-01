import type { ReactNode } from 'react'
import './pill.css'

export const PILL_LABELS = {
  directional: 'Directional',
  estimate: 'Estimate',
  projection: 'Projection',
} as const

export type PillKind = keyof typeof PILL_LABELS

interface PillProps {
  children: ReactNode
}

export const Pill = ({ children }: PillProps) => <span className="pill">{children}</span>
