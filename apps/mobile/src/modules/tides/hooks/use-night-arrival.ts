import { useEffect, useRef, useState, type RefObject } from 'react'
import { AccessibilityInfo, type FlatList } from 'react-native'
import { useTranslate } from '../../language'
import { type DiaryRow } from './diary-rows'

type UseNightArrivalArgs = {
  rows: readonly DiaryRow[]
  nightDayKey: string | null
  onArrived?: (() => void) | undefined
  listRef: RefObject<FlatList<DiaryRow> | null>
}

export const useNightArrival = ({ rows, nightDayKey, onArrived, listRef }: UseNightArrivalArgs) => {
  const t = useTranslate()
  const [focusedNightDayKey, setFocusedNightDayKey] = useState<string | null>(null)
  const arrivedAt = useRef<string | null>(null)

  useEffect(() => {
    if (nightDayKey === null) {
      arrivedAt.current = null
      return
    }
    if (arrivedAt.current === nightDayKey) return
    const index = rows.findIndex((row) => row.kind === 'night' && row.night.dayKey === nightDayKey)
    if (index < 0) return
    arrivedAt.current = nightDayKey
    listRef.current?.scrollToIndex({ index, viewPosition: 0.3, animated: false })
    setFocusedNightDayKey(nightDayKey)
    AccessibilityInfo.announceForAccessibility(t('entry.dream.saved.haze'))
    onArrived?.()
  }, [rows, nightDayKey, onArrived, listRef, t])

  const handleScrollToIndexFailed = (info: { index: number; averageItemLength: number }): void => {
    listRef.current?.scrollToOffset({ offset: info.averageItemLength * info.index, animated: false })
  }

  return { focusedNightDayKey, handleScrollToIndexFailed } as const
}
