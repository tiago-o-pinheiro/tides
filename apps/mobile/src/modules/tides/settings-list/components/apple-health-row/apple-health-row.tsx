import { useHaze } from '../../../../../common/components'
import { AmbientSwitch } from '../../../../../common/widgets'
import { useAppleHealthToggle } from '../../hooks/use-apple-health-toggle'
import { type SettingsRowContext } from '../settings-section-list/render-settings-row.types'
import type { SettingsDataToggleRow } from '../../tree/settings-sections.types'
import { SettingsRow } from '../settings-row'

type AppleHealthRowProps = {
  row: SettingsDataToggleRow
  ctx: Pick<SettingsRowContext, 't' | 'isSaving' | 'track' | 'onOpenDetail'>
}

export const AppleHealthRow = ({ row, ctx }: AppleHealthRowProps) => {
  const { t, isSaving, track, onOpenDetail } = ctx
  const haze = useHaze()
  const { status, handleChange } = useAppleHealthToggle({ haze, t })

  if (status === 'unavailable') return null

  const refusedLine = status === 'denied' ? t('you.data.health.denied.row') : null

  return (
    <SettingsRow
      label={t(row.labelKey)}
      sub={refusedLine ?? t(row.promptKey)}
      accessibilityHint={refusedLine ?? t('you.data.health.a11y-hint')}
      control={
        <>
          <AmbientSwitch
            on={status === 'on'}
            saving={isSaving(row.id)}
            onChange={(next) => track(row.id, () => handleChange(next))}
            accessibilityLabel={t(row.labelKey)}
            onLabel={t('you.notifications.toggle.on')}
            offLabel={t('you.notifications.toggle.off')}
          />
        </>
      }
      onPress={() => onOpenDetail({ kind: 'data-toggle', id: row.toggleId })}
    />
  )
}
