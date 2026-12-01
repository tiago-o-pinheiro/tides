import { useCallback, useMemo, useState } from 'react'
import * as Haptics from 'expo-haptics'
import { type Models } from '@tides/models'
import { patchMeOptimistic } from '../../../../../../core/services/outbox'
import { type HazeApi } from '../../../../../../common/components/haze-host/haze-host.types'
import { type TranslateFn } from '../../../../../language'

// Three-state date edit lifecycle: resting, editing, and confirmation.
type DateReanchorState = 'anchored' | 'editing' | 'confirm'

type UseBirthDateDetailArgs = {
  user: Models.User | null
  t: TranslateFn
  haze: HazeApi
  onBack: () => void
}

export const useBirthDateDetail = ({ user, t, haze, onBack }: UseBirthDateDetailArgs) => {
  const [editing, setEditing] = useState(false)
  const [armed, setArmed] = useState(false)
  const [dateDraft, setDateDraft] = useState(user?.birthDate ?? '')

  const isDirty = dateDraft.length > 0 && dateDraft !== (user?.birthDate ?? '')

  const reanchorState: DateReanchorState = !editing
    ? 'anchored'
    : armed && isDirty
      ? 'confirm'
      : 'editing'

  const onRevisit = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {})
    setEditing(true)
  }, [])

  const onDraftChange = useCallback((next: string) => {
    setDateDraft(next)
    setArmed((prev) => (prev ? false : prev))
  }, [])

  const onReturn = useCallback(() => {
    setEditing(false)
    setArmed(false)
    setDateDraft(user?.birthDate ?? '')
  }, [user?.birthDate])

  const onArm = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {})
    setArmed(true)
  }, [])

  const onCommit = useCallback(async () => {
    const outcome = await patchMeOptimistic({ birthDate: dateDraft })
    if (outcome.status === 'failed') {
      haze.show({
        message: t('settings.save.error.haze'),
        tone: 'unmet',
        dedupeKey: 'settings.save.error',
        durationMs: 2200,
        throttleMs: 1500,
      })
      return
    }
    haze.show({
      message: t('settings.saved.haze'),
      tone: 'acknowledged',
      dedupeKey: 'settings.saved',
      durationMs: 2200,
      throttleMs: 1500,
    })
    onBack()
  }, [dateDraft, haze, t, onBack])

  const actions = useMemo(
    () => ({ onRevisit, onDraftChange, onReturn, onArm, onCommit }),
    [onRevisit, onDraftChange, onReturn, onArm, onCommit],
  )

  return { reanchorState, dateDraft, isDirty, actions } as const
}
