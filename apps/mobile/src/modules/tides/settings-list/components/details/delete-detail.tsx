import { useRef } from 'react'
import { Text, View } from 'react-native'
import { QuietAction } from '@tides/ui'
import { usePlatformFeature } from '@tides/ui/hooks/use-platform-feature'
import { useAppleHealthWriteHeld } from '../../../../health'
import { openManageSubscriptions } from '../../../paywall/lib/manage-subscriptions'
import { useDeleteSubscriptionNotice } from '../../../settings-wheel/hooks/use-delete-subscription-notice'
import { deleteMe } from '../../../you-edits/account-actions'
import { tearDownDeletedSession } from '../../tear-down-deleted-session'
import { deleteCopyKeysFor } from './delete-copy-keys'
import { DetailShell, DetailTitle } from '../detail-shell'
import { HoldToDelete, type HoldToDeleteHandle } from '../hold-to-delete'
import { detailStylesFor } from './detail.styles'
import type { SettingsDetailContext } from './settings-detail.types'
import { useTheme } from '@tides/ui/theme'

export const DeleteDetail = ({ ctx }: { ctx: SettingsDetailContext }) => {
  const { scheme } = useTheme()
  const detailStyles = detailStylesFor(scheme)
  const { t, haze, dismissSurface, onBack } = ctx
  const notice = useDeleteSubscriptionNotice()
  const appleHealthWriteHeld = useAppleHealthWriteHeld()
  const deleteCopyKeys = deleteCopyKeysFor({
    astrologyCarried: usePlatformFeature('astrology'),
    appleHealthCarried: usePlatformFeature('appleHealth') && appleHealthWriteHeld,
  })
  const holdRef = useRef<HoldToDeleteHandle>(null)

  const handleCommit = () => {
    void (async () => {
      const ok = await deleteMe()
      if (!ok) {
        holdRef.current?.reset()
        haze.show({
          message: t('you.data.delete.failed.haze'),
          tone: 'unmet',
          dedupeKey: 'settings.delete.failed',
          durationMs: 3800,
          throttleMs: 4000,
        })
        return
      }
      dismissSurface()
      await tearDownDeletedSession()
    })()
  }

  return (
    <DetailShell
      crumb={t('you.data.header')}
      onBack={onBack}
      backLabel={t('you.settings.action.back')}
    >
      <DetailTitle aside={t('you.data.delete.aside')}>{t('you.data.delete.label')}</DetailTitle>
      {deleteCopyKeys.map((key) => (
        <Text key={key} style={detailStyles.proseBlock} maxFontSizeMultiplier={1.6}>
          {t(key)}
        </Text>
      ))}
      {notice ? (
        <View style={[detailStyles.centeredBlock, detailStyles.microCenteredTop]}>
          <Text style={detailStyles.microCentered} maxFontSizeMultiplier={1.6}>
            {notice.notice}
          </Text>
          <View style={detailStyles.ghostBlock}>
            <QuietAction
              tone="sage"
              label={notice.manageLabel}
              accessibilityHint={notice.manageHint}
              onPress={() => {
                void openManageSubscriptions()
              }}
            />
          </View>
        </View>
      ) : null}
      <View style={detailStyles.actionBlock}>
        <HoldToDelete
          ref={holdRef}
          label={t('you.data.delete.hold')}
          holdingLabel={t('you.data.delete.holding')}
          doneLabel={t('you.data.delete.label')}
          accessibilityLabel={t('you.data.delete.label')}
          accessibilityHint={t('you.data.delete.hold')}
          onCommit={handleCommit}
        />
      </View>
      <View style={detailStyles.ghostBlock}>
        <QuietAction tone="tertiary" label={t('you.data.delete.keep')} onPress={onBack} />
      </View>
    </DetailShell>
  )
}
