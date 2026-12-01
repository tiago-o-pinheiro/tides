import { usePlatformFeature } from '@tides/ui/hooks/use-platform-feature'
import { useHaze } from '../../../../../common/components'
import { AmbientSwitch } from '../../../../../common/widgets'
import { useDreamJournalToggle } from '../../hooks/use-dream-journal-toggle'
import { type SettingsRowContext } from '../settings-section-list/render-settings-row.types'
import type { SettingsDataToggleRow } from '../../tree/settings-sections.types'
import { SettingsRow } from '../settings-row'

type DreamJournalRowProps = {
  row: SettingsDataToggleRow
  ctx: Pick<SettingsRowContext, 't' | 'user' | 'isSaving' | 'track' | 'onOpenDetail'>
}

export const DreamJournalRow = ({ row, ctx }: DreamJournalRowProps) => {
  const { t, user, isSaving, track, onOpenDetail } = ctx
  const available = usePlatformFeature('dreams')
  const haze = useHaze()
  const { handleDreamJournalChange } = useDreamJournalToggle({ haze, t })

  if (!available) return null

  return (
    <SettingsRow
      label={t(row.labelKey)}
      sub={t(row.promptKey)}
      accessibilityHint={t('you.data.dreams.a11y-hint')}
      control={
        <>
          <AmbientSwitch
            on={user?.dreamJournalEnabled ?? false}
            saving={isSaving(row.id)}
            onChange={(next) => track(row.id, () => handleDreamJournalChange(next))}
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
