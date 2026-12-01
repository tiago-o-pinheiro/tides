import { useEffect } from 'react'
import { type SupportedLocale } from '@tides/translations'
import { patchMeOptimistic } from '../../../../../../core/services/outbox'
import { type Models } from '@tides/models'
import { useBirthPlacePicker } from '../../../../shared/hooks/use-birth-place-picker'
import { type HazeApi } from '../../../../../../common/components/haze-host/haze-host.types'
import { type TranslateFn } from '../../../../../language'
import { type SettingsPlaceInitial } from '../../../lib'
import { type useRowSaveState } from '../../../hooks/use-row-save-state'

type PlaceDetailKind = 'live' | 'birth'

type UsePlaceCommitArgs = {
  kind: PlaceDetailKind
  seed: SettingsPlaceInitial | null
  language: SupportedLocale
  rowSaveState: ReturnType<typeof useRowSaveState>
  t: TranslateFn
  haze: HazeApi
  onBack: () => void
  onSaved?: ((user: Models.User) => Promise<void>) | undefined
}

const sameSeed = (
  a: SettingsPlaceInitial | null,
  b: SettingsPlaceInitial | null,
): boolean => {
  if (a === null || b === null) return a === b
  return a.city === b.city && a.lat === b.lat && a.lng === b.lng
}

export const usePlaceCommit = ({
  kind,
  seed,
  language,
  rowSaveState,
  t,
  haze,
  onBack,
  onSaved,
}: UsePlaceCommitArgs) => {
  const rowKey = kind === 'live' ? 'location' : 'birth-place'
  const picker = useBirthPlacePicker({ initial: seed, language, onCommit: () => undefined })
  const selected = picker.selected

  useEffect(() => {
    if (!selected || sameSeed(selected, seed)) return
    let active = true
    const label = selected.country ? `${selected.city}, ${selected.country}` : selected.city

    rowSaveState.track(rowKey, async () => {
      const outcome =
        kind === 'live'
          ? await patchMeOptimistic({
              locationLabel: label,
              locationLat: selected.lat,
              locationLng: selected.lng,
            })
          : await patchMeOptimistic({
              ...(onSaved ? { astrologyEnabled: false } : {}),
              birthPlace: label,
              birthPlaceLat: selected.lat,
              birthPlaceLng: selected.lng,
            })

      if (!active) return
      if (outcome.status === 'failed') {
        rowSaveState.failure.set(rowKey, label)
        onBack()
        return
      }
      rowSaveState.failure.clear(rowKey)
      if (onSaved) {
        if (outcome.status === 'ok') await onSaved(outcome.user)
        else onBack()
        return
      }
      if (outcome.status === 'ok') {
        haze.show({ message: t('settings.saved.haze'), tone: 'acknowledged', dedupeKey: 'settings.saved' })
      }
      onBack()
    })
    return () => { active = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected])

  return { picker }
}
