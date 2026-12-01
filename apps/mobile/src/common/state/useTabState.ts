import { useState } from 'react'

export const TABS = ['today', 'journey', 'notice'] as const
export type Tab = (typeof TABS)[number]

export const useTabState = (
  initial: Tab = 'today',
): { tab: Tab; setTab: (next: Tab) => void } => {
  const [tab, setTab] = useState<Tab>(initial)
  return { tab, setTab }
}
