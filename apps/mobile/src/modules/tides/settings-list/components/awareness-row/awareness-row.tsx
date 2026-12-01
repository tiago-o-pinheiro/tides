import { useState } from 'react'
import { useHaze } from '../../../../../common/components'
import { AmbientSwitch } from '../../../../../common/widgets'
import { AwarenessIntroHost } from '../../../awareness/components/awareness-intro-host'
import { useAwarenessToggle } from '../../hooks/use-awareness-toggle'
import { AwarenessOffConfirm } from '../awareness-off-confirm'
import { type SettingsRowContext } from '../settings-section-list/render-settings-row.types'
import type { SettingsDataToggleRow } from '../../tree/settings-sections.types'
import { SettingsRow } from '../settings-row'

type AwarenessRowProps = {
  row: SettingsDataToggleRow
  ctx: Pick<SettingsRowContext, 't' | 'user' | 'isSaving' | 'track' | 'onOpenDetail'>
}

export const AwarenessRow = ({ row, ctx }: AwarenessRowProps) => {
  const { t, user, isSaving, track, onOpenDetail } = ctx
  const haze = useHaze()
  const { handleAwarenessChange, announceAwarenessOn } = useAwarenessToggle({ haze, t })
  const [isConfirming, setIsConfirming] = useState(false)
  const [isIntroVisible, setIsIntroVisible] = useState(false)

  if (user?.awarenessOfferable === false) return null

  const handleChange = (next: boolean) => {
    if (!next) {
      setIsConfirming(true)
      return
    }
    setIsIntroVisible(true)
  }

  const handleCommit = () => {
    setIsConfirming(false)
    track(row.id, () => handleAwarenessChange(false))
  }

  return (
    <>
      <SettingsRow
        label={t(row.labelKey)}
        sub={t(row.promptKey)}
        control={
          <AmbientSwitch
            on={user?.awarenessConsent === 'granted'}
            saving={isSaving(row.id)}
            onChange={handleChange}
            accessibilityLabel={t(row.labelKey)}
            onLabel={t('you.notifications.toggle.on')}
            offLabel={t('you.notifications.toggle.off')}
          />
        }
        onPress={() => onOpenDetail({ kind: 'data-toggle', id: row.toggleId })}
      />
      <AwarenessIntroHost
        visible={isIntroVisible}
        onClose={() => setIsIntroVisible(false)}
        onGranted={announceAwarenessOn}
      />
      {isConfirming ? (
        <AwarenessOffConfirm
          onCommit={handleCommit}
          onCancel={() => setIsConfirming(false)}
          isSaving={isSaving(row.id)}
        />
      ) : null}
    </>
  )
}
