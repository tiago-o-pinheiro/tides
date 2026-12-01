import type { ReactNode } from 'react'
import { HiddenTable } from './hidden-table'
import './chart-frame.css'

export type ChartHeight = 'regular' | 'short' | 'tall' | 'fill'

export interface HiddenTableData {
  caption: string
  columns: readonly string[]
  rows: ReadonlyArray<readonly string[]>
}

interface ChartFrameProps {
  label: string
  height?: ChartHeight
  table?: HiddenTableData
  children: ReactNode
}

export const ChartFrame = ({ label, height = 'regular', table, children }: ChartFrameProps) => (
  <>
    <div className={`chart-frame chart-frame--${height}`} role="img" aria-label={label}>
      {children}
    </div>
    {table && <HiddenTable {...table} />}
  </>
)
