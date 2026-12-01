import type { WeeklyReadingProps } from './weekly-reading'

export type TopSlotProps =
  | { kind: 'reading'; props: WeeklyReadingProps }
  | { kind: 'pending' }
  | { kind: 'invitation'; onOpenPaywall: () => void }
  | { kind: 'none' }
