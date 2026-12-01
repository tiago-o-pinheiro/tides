import { createContext, type ReactNode } from 'react'

export type EmailSheetChrome = {
  title: string
  body: readonly ReactNode[]
  commitLabel: string
  onCommit: () => void
  commitDisabled: boolean
  commitLoading: boolean
  ghostLabel: string | undefined
  onGhost: (() => void) | undefined
  legalLine: 'none' | 'courtesy' | 'disclosure'
}

export type EmailSheetSlot = {
  register: (chrome: EmailSheetChrome) => void
}

export const EmailSheetContext = createContext<EmailSheetSlot | null>(null)
