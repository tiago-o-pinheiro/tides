import { useState } from 'react'
import { Linking, Platform, View } from 'react-native'
import Constants from 'expo-constants'
import * as Haptics from 'expo-haptics'
import { DetailShell, DetailTitle } from '../detail-shell'
import { detailStylesFor } from './detail.styles'
import type { SettingsDetailContext } from './settings-detail.types'
import { useTheme } from '@tides/ui/theme'
import { Button } from '@tides/ui'

export const FeedbackDetail = ({ ctx }: { ctx: SettingsDetailContext }) => {
  const { scheme } = useTheme()
  const detailStyles = detailStylesFor(scheme)
  const { t, language, onBack } = ctx
  const [failed, setFailed] = useState(false)
  const feedbackEmail = process.env.EXPO_PUBLIC_FEEDBACK_EMAIL ?? ''

  const handleSend = async () => {
    if (!feedbackEmail) {
      setFailed(true)
      return
    }
    const version = Constants.expoConfig?.version ?? 'unknown'
    const subject = t('you.support.feedback.mail.subject')
    const body = t('you.support.feedback.mail.body', {
      version,
      platform: Platform.OS,
      osVersion: String(Platform.Version),
      locale: language,
    })
    const url = `mailto:${feedbackEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
    try {
      const canOpen = await Linking.canOpenURL(url)
      if (!canOpen) {
        setFailed(true)
        return
      }
      await Linking.openURL(url)
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {})
      onBack()
    } catch {
      setFailed(true)
    }
  }

  return (
    <DetailShell
      crumb={t('you.support.header')}
      onBack={onBack}
      backLabel={t('you.settings.action.back')}
    >
      <DetailTitle
        centered
        aside={
          failed
            ? t('you.support.feedback.fallback', { email: feedbackEmail })
            : t('you.support.feedback.aside')
        }
      >
        {t('you.support.feedback.label')}
      </DetailTitle>
      <View style={detailStyles.centeredBlock}>
        <Button
          label={t('you.support.feedback.arm')}
          onPress={() => {
            void handleSend()
          }}
        />
      </View>
    </DetailShell>
  )
}
