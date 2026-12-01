import { useCallback, useRef } from 'react'
import { type Models } from '@tides/models'
import { getQueryData } from '@tides/react-kit'
import { apiClient, useAuth } from '../../../../../core/services/auth'
import { useHaze } from '../../../../../common/components/haze-host'
import { useTranslate } from '../../../../language'
import { dayExtrasKey, patchDayExtras } from '../lib/day-extras-cache'
import { invalidateEchoes } from '../../../echoes/hooks/echoes-query-keys'

type RemovedLabel = { label: Models.EntryLabel; index: number }

const withoutLabel = (labels: Models.EntryLabel[], labelId: string) =>
  labels.filter((label) => label.labelId !== labelId)

const withLabelAt = (labels: Models.EntryLabel[], { label, index }: RemovedLabel) =>
  labels.some((existing) => existing.labelId === label.labelId)
    ? labels
    : [...labels.slice(0, index), label, ...labels.slice(index)]

export const useLabelCorrection = (entryId: string) => {
  const { user } = useAuth()
  const userId = user?.id ?? null
  const haze = useHaze()
  const t = useTranslate()
  const removedLabels = useRef(new Map<string, RemovedLabel>())

  const putRemoved = useCallback(
    (labelId: string, removed: boolean) =>
      apiClient.put<Models.EntryLabel[], Models.SetLabelRemovedInput>(
        `/mood-entries/${encodeURIComponent(entryId)}/labels/${encodeURIComponent(labelId)}`,
        { removed },
      ),
    [entryId],
  )

  const showFailure = useCallback(() => {
    haze.show({ message: t('day.label.failed.haze'), tone: 'unmet', dedupeKey: 'day.label.failed' })
  }, [haze, t])

  const remove = useCallback(
    async (labelId: string): Promise<boolean> => {
      const labels = getQueryData<Models.DayExtras>(dayExtrasKey(entryId))?.labels ?? []
      const index = labels.findIndex((label) => label.labelId === labelId)
      const label = labels[index]
      if (label !== undefined) {
        removedLabels.current.set(labelId, { label, index })
        patchDayExtras(entryId, (extras) => ({ ...extras, labels: withoutLabel(extras.labels, labelId) }))
      }
      try {
        const live = await putRemoved(labelId, true)
        if (removedLabels.current.has(labelId)) {
          patchDayExtras(entryId, (extras) => ({ ...extras, labels: live }))
        }
        if (userId !== null) invalidateEchoes(userId)
        return true
      } catch {
        const removedLabel = removedLabels.current.get(labelId)
        removedLabels.current.delete(labelId)
        if (removedLabel !== undefined) {
          patchDayExtras(entryId, (extras) => ({ ...extras, labels: withLabelAt(extras.labels, removedLabel) }))
        }
        showFailure()
        return false
      }
    },
    [entryId, putRemoved, showFailure, userId],
  )

  const restore = useCallback(
    async (labelId: string): Promise<boolean> => {
      const removedLabel = removedLabels.current.get(labelId)
      if (removedLabel === undefined) return false
      removedLabels.current.delete(labelId)
      patchDayExtras(entryId, (extras) => ({ ...extras, labels: withLabelAt(extras.labels, removedLabel) }))
      try {
        const live = await putRemoved(labelId, false)
        patchDayExtras(entryId, (extras) => ({ ...extras, labels: live }))
        if (userId !== null) invalidateEchoes(userId)
        return true
      } catch {
        removedLabels.current.set(labelId, removedLabel)
        patchDayExtras(entryId, (extras) => ({ ...extras, labels: withoutLabel(extras.labels, labelId) }))
        showFailure()
        return false
      }
    },
    [entryId, putRemoved, showFailure, userId],
  )

  return { remove, restore } as const
}
