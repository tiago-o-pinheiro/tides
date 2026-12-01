import { useState } from 'react'
import { View } from 'react-native'
import * as Haptics from 'expo-haptics'
import { exportMe } from '../../../you-edits/account-actions'
import { shareExport } from '../../../you-edits/share-export'
import { DetailShell, DetailTitle } from '../detail-shell'
import { detailStylesFor } from './detail.styles'
import type { SettingsDetailContext } from './settings-detail.types'
import { useTheme } from '@tides/ui/theme'
import { Button } from '@tides/ui'

export const ExportDetail = ({ ctx }: { ctx: SettingsDetailContext }) => {
  const { scheme } = useTheme()
  const detailStyles = detailStylesFor(scheme)
  const { t, haze, onBack } = ctx
  const [busy, setBusy] = useState(false)

  const handleExport = async () => {
    setBusy(true)
    const payload = await exportMe()
    const ok = payload !== null && await shareExport(payload)
    setBusy(false)
    if (!ok) {
      haze.show({
        message: t('you.data.export.failed.haze'),
        tone: 'unmet',
        dedupeKey: 'settings.export.failed',
        durationMs: 3800,
        throttleMs: 4000,
      })
      return
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {})
    onBack()
  }

  return (
    <DetailShell
      crumb={t('you.data.header')}
      onBack={onBack}
      backLabel={t('you.settings.action.back')}
    >
      <DetailTitle aside={t('you.data.export.aside')}>{t('you.data.export.label')}</DetailTitle>
      <View style={detailStyles.actionBlock}>
        <Button
          label={busy ? t('you.data.export.preparing') : t('you.data.export.label')}
          loading={busy}
          onPress={() => {
            void handleExport()
          }}
        />
      </View>
    </DetailShell>
  )
}
