import { useRef } from 'react'
import { Text, View } from 'react-native'
import { QuietAction } from '@tides/ui'
import { removeBirthDetails } from '../../../you-edits/remove-birth-details'
import { DetailShell, DetailTitle } from '../detail-shell'
import { HoldToDelete, type HoldToDeleteHandle } from '../hold-to-delete'
import { detailStylesFor } from './detail.styles'
import type { SettingsDetailContext } from './settings-detail.types'
import { useTheme } from '@tides/ui/theme'

export const BirthRemoveDetail = ({ ctx }: { ctx: SettingsDetailContext }) => {
  const { scheme } = useTheme()
  const detailStyles = detailStylesFor(scheme)
  const { t, haze, onBack } = ctx
  const holdRef = useRef<HoldToDeleteHandle>(null)

  const handleCommit = () => {
    void (async () => {
      const ok = await removeBirthDetails()
      if (!ok) {
        holdRef.current?.reset()
        haze.show({
          message: t('you.birth.remove.failed.haze'),
          tone: 'unmet',
          dedupeKey: 'settings.birth-remove.failed',
          durationMs: 3800,
          throttleMs: 4000,
        })
        return
      }
      haze.show({
        message: t('you.birth.remove.done.haze'),
        tone: 'acknowledged',
        dedupeKey: 'settings.birth-remove.done',
        durationMs: 2600,
        throttleMs: 1500,
      })
      onBack()
    })()
  }

  return (
    <DetailShell
      crumb={t('you.birth.header')}
      onBack={onBack}
      backLabel={t('you.settings.action.back')}
    >
      <DetailTitle aside={t('you.birth.remove.aside')}>
        {t('you.birth.remove.label')}
      </DetailTitle>
      <Text style={detailStyles.proseBlock} maxFontSizeMultiplier={1.6}>
        {t('you.birth.remove.body')}
      </Text>
      <View style={detailStyles.actionBlock}>
        <HoldToDelete
          ref={holdRef}
          label={t('you.birth.remove.hold')}
          holdingLabel={t('you.birth.remove.holding')}
          doneLabel={t('you.birth.remove.label')}
          accessibilityLabel={t('you.birth.remove.label')}
          accessibilityHint={t('you.birth.remove.hold')}
          onCommit={handleCommit}
        />
      </View>
      <View style={detailStyles.ghostBlock}>
        <QuietAction tone="tertiary" label={t('you.birth.remove.keep')} onPress={onBack} />
      </View>
    </DetailShell>
  )
}
