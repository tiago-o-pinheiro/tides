import { useState } from 'react'
import { Pressable, Text, View } from 'react-native'
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated'
import * as Haptics from 'expo-haptics'
import { type TranslationKey } from '@tides/translations'
import { duration, easing, sizes } from '@tides/styleguide'
import { Button, Plate, QuietAction, Switch } from '@tides/ui'
import { useReduceMotion } from '@tides/ui/hooks/use-reduce-motion'
import { useTheme } from '@tides/ui/theme'
import { useLanguage, useTranslate } from '../../../language'
import { useConsentCommit } from '../../../onboarding/hooks/use-consent-commit'
import { type ConsentToggleKey, useConsentToggles } from '../../../onboarding/hooks/use-consent-toggles'
import { formatReminderHour } from '../../format-reminder-hour'
import { DEFAULT_DAILY_REMINDER_HOUR, updateNotifyPrefs } from '../../notify-prefs'
import { useNotifyInviteVisibility } from './hooks/use-notify-invite-visibility'
import { stylesFor } from './styles'

type NotifyInviteProps = {
  userId: string
}

const ROWS: ReadonlyArray<{
  key: ConsentToggleKey
  labelKey: TranslationKey
  cadenceKey: TranslationKey
}> = [
  {
    key: 'dailyReminder',
    labelKey: 'onboarding.ritual.row.daily',
    cadenceKey: 'onboarding.ritual.daily-reminder-cadence',
  },
  {
    key: 'newInsight',
    labelKey: 'onboarding.ritual.row.insight',
    cadenceKey: 'onboarding.ritual.new-insight-cadence',
  },
  {
    key: 'moonPhase',
    labelKey: 'onboarding.ritual.row.phase',
    cadenceKey: 'onboarding.ritual.moon-phase-cadence',
  },
]

const markOsRefused = () => {
  void updateNotifyPrefs((prev) => ({ ...prev, master: false }))
}

export const NotifyInvite = ({ userId }: NotifyInviteProps) => {
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  const t = useTranslate()
  const { language } = useLanguage()
  const reduceMotion = useReduceMotion()
  const { visible, markSeen } = useNotifyInviteVisibility(userId)
  const [dismissed, setDismissed] = useState(false)
  const { values, setValue, master } = useConsentToggles()

  const finish = () => {
    markSeen()
    setDismissed(true)
  }

  const { requesting, handleEnable } = useConsentCommit({
    toggleValues: values,
    master,
    hour: DEFAULT_DAILY_REMINDER_HOUR,
    t,
    onBlocked: () => {
      markOsRefused()
      finish()
    },
    onContinue: finish,
  })

  if (!visible || dismissed) return null

  const settle = reduceMotion ? 0 : duration.gentle
  const cadenceFor = (key: ConsentToggleKey, cadenceKey: TranslationKey) =>
    key === 'dailyReminder'
      ? t(cadenceKey, { hour: formatReminderHour(DEFAULT_DAILY_REMINDER_HOUR, language) })
      : t(cadenceKey)

  return (
    <Animated.View
      style={styles.root}
      entering={FadeIn.duration(settle).easing(easing.gentle)}
      exiting={FadeOut.duration(settle).easing(easing.gentle)}
    >
      <Plate>
        <Text style={styles.title} accessibilityRole="header" maxFontSizeMultiplier={sizes.fontScaleCeiling.title}>
          {t('onboarding.ritual.title')}
        </Text>
        <Text style={styles.sub} maxFontSizeMultiplier={sizes.fontScaleCeiling.body}>
          {t('onboarding.ritual.sub')}
        </Text>
        <View style={styles.rows}>
          {ROWS.map((row, index) => {
            const label = t(row.labelKey)
            const cadence = cadenceFor(row.key, row.cadenceKey)
            const on = values[row.key]
            const toggle = () => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {})
              setValue(row.key, !on)
            }
            return (
              <View key={row.key}>
                {index === 0 ? null : <View style={styles.divider} />}
                <Pressable
                  style={styles.row}
                  onPress={toggle}
                  accessibilityRole="switch"
                  accessibilityLabel={label}
                  accessibilityHint={cadence}
                  accessibilityState={{ checked: on }}
                  accessibilityValue={{ text: t(on ? 'you.notifications.toggle.on' : 'you.notifications.toggle.off') }}
                >
                  <View style={styles.text}>
                    <Text style={styles.label} maxFontSizeMultiplier={sizes.fontScaleCeiling.title}>
                      {label}
                    </Text>
                    <Text style={styles.cadence} maxFontSizeMultiplier={sizes.fontScaleCeiling.body}>
                      {cadence}
                    </Text>
                  </View>
                  <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
                    <Switch
                      on={on}
                      onChange={(next) => setValue(row.key, next)}
                      accessibilityLabel={label}
                      onLabel={t('you.notifications.toggle.on')}
                      offLabel={t('you.notifications.toggle.off')}
                    />
                  </View>
                </Pressable>
              </View>
            )
          })}
        </View>
        <View style={styles.actions}>
          <Button
            size="compact"
            variant="secondary"
            label={t('onboarding.ritual.enable')}
            onPress={() => void handleEnable()}
            loading={requesting}
            accessibilityLabel={t('onboarding.ritual.enable')}
          />
          <QuietAction
            tone="secondary"
            surface="plate"
            label={t('onboarding.not-now')}
            accessibilityLabel={t('onboarding.not-now')}
            onPress={finish}
          />
        </View>
      </Plate>
    </Animated.View>
  )
}
