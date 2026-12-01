import { useState } from 'react'
import { Platform, View } from 'react-native'
import { type Models } from '@tides/models'
import { type TranslationKey } from '@tides/translations'
import { AmbientSwitch } from '../../../../../common/widgets'
import { AwarenessOffConfirm } from '../awareness-off-confirm'
import { DetailShell, DetailTitle } from '../detail-shell'
import { AwarenessIntroHost } from '../../../awareness/components/awareness-intro-host'
import { useAwarenessToggle } from '../../hooks/use-awareness-toggle'
import { useDreamJournalToggle } from '../../hooks/use-dream-journal-toggle'
import { detailStylesFor } from './detail.styles'
import type { SettingsDetailContext } from './settings-detail.types'
import type { SettingsDataToggleId } from '../../tree/settings-sections.types'
import { useTheme } from '@tides/ui/theme'

type UserDataToggleId = Exclude<SettingsDataToggleId, 'appleHealth'>

const DATA_TOGGLE_LABEL_KEY: Record<UserDataToggleId, TranslationKey> = {
  ai: 'you.data.ai.label',
  resurfacing: 'you.data.resurfacing.label',
  awareness: 'you.data.awareness.label',
  dreams: 'you.data.dreams.label',
}
const DATA_TOGGLE_ASIDE_KEY: Record<UserDataToggleId, TranslationKey> = {
  ai: 'you.data.ai.aside',
  resurfacing: 'you.data.resurfacing.aside',
  awareness: 'you.data.awareness.prompt',
  dreams: 'you.data.dreams.prompt',
}

export const dataToggleValueOf = (
  id: UserDataToggleId,
  user: Models.User | null,
): boolean => {
  if (id === 'ai') return user?.aiReflectionsEnabled ?? true
  if (id === 'resurfacing') return user?.resurfacingEnabled ?? true
  if (id === 'awareness') return user?.awarenessConsent === 'granted'
  return user?.dreamJournalEnabled ?? false
}

type DataToggleDetailProps = {
  ctx: SettingsDetailContext
  id: UserDataToggleId
}

export const DataToggleDetail = ({ ctx, id }: DataToggleDetailProps) => {
  const { scheme } = useTheme()
  const detailStyles = detailStylesFor(scheme)
  const { t, user, toggles, haze, rowSaveState, onBack } = ctx
  const { handleDreamJournalChange } = useDreamJournalToggle({ haze, t })
  const { handleAwarenessChange, announceAwarenessOn } = useAwarenessToggle({ haze, t })
  const [isConfirmingOff, setIsConfirmingOff] = useState(false)
  const [isIntroVisible, setIsIntroVisible] = useState(false)
  const labelKey = DATA_TOGGLE_LABEL_KEY[id]
  const asideKey = id === 'ai' && Platform.OS === 'ios'
    ? 'you.data.ai.aside-ios'
    : DATA_TOGGLE_ASIDE_KEY[id]

  const handleChange = (next: boolean) => {
    if (id === 'ai') {
      rowSaveState.track(id, () =>
        toggles.handleAiReflectionsChange(next, 'you.data.ai.toast.on', 'you.data.ai.toast.off'),
      )
      return
    }
    if (id === 'resurfacing') {
      rowSaveState.track(id, () => toggles.handleResurfacingChange(next))
      return
    }
    if (id === 'awareness') {
      if (!next) {
        setIsConfirmingOff(true)
        return
      }
      setIsIntroVisible(true)
      return
    }
    rowSaveState.track(id, () => handleDreamJournalChange(next))
  }

  return (
    <DetailShell
      crumb={t('you.data.header')}
      onBack={onBack}
      backLabel={t('you.settings.action.back')}
    >
      <DetailTitle aside={t(asideKey)}>{t(labelKey)}</DetailTitle>
      <View style={detailStyles.toggleRow}>
        <AmbientSwitch
          on={dataToggleValueOf(id, user)}
          saving={rowSaveState.isSaving(id)}
          onChange={handleChange}
          accessibilityLabel={t(labelKey)}
          onLabel={t('you.notifications.toggle.on')}
          offLabel={t('you.notifications.toggle.off')}
        />
      </View>
      {id === 'awareness' ? (
        <AwarenessIntroHost
          visible={isIntroVisible}
          onClose={() => setIsIntroVisible(false)}
          onGranted={announceAwarenessOn}
        />
      ) : null}
      {id === 'awareness' && isConfirmingOff ? (
        <AwarenessOffConfirm
          onCommit={() => {
            setIsConfirmingOff(false)
            rowSaveState.track(id, () => handleAwarenessChange(false))
          }}
          onCancel={() => setIsConfirmingOff(false)}
          isSaving={rowSaveState.isSaving(id)}
        />
      ) : null}
    </DetailShell>
  )
}
