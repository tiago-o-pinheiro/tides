import { useEffect, useRef, useState } from 'react'
import { View } from 'react-native'
import { patchMeOptimistic } from '../../../../../core/services/outbox'
import { TimeStepper } from '../../../shared/components/time-stepper'
import { useBirthTimeInput } from '../../../shared/hooks'
import { astrologyEnabledOf } from '../../lib'
import { DetailShell, DetailTitle } from '../detail-shell'
import { styles } from './birth-time-detail.styles'
import { detailStylesFor } from './detail.styles'
import type { SettingsDetailContext } from './settings-detail.types'
import { useTheme } from '@tides/ui/theme'
import { Button } from '@tides/ui'

export const BirthTimeDetail = ({
  ctx,
  pendingEnable = false,
}: {
  ctx: SettingsDetailContext
  pendingEnable?: boolean
}) => {
  const { scheme } = useTheme()
  const detailStyles = detailStylesFor(scheme)
  const { t, user, haze, onBack } = ctx
  const [saving, setSaving] = useState(false)
  const active = useRef(false)
  useEffect(() => {
    active.current = true
    return () => { active.current = false }
  }, [])
  const input = useBirthTimeInput({ initial: user?.birthTime ?? null, onCommit: () => undefined })

  const handleSave = async () => {
    const turnsAstrologyOff = astrologyEnabledOf(user) && input.normalizedValue === null
    setSaving(true)
    const outcome = await patchMeOptimistic({ birthTime: input.normalizedValue, ...(pendingEnable ? { astrologyEnabled: false } : {}) })
    if (!active.current) return
    setSaving(false)
    if (outcome.status === 'failed') {
      haze.show({
        message: t('settings.save.error.haze'),
        tone: 'unmet',
        dedupeKey: 'settings.save.error',
        durationMs: 2200,
        throttleMs: 1500,
      })
      return
    }
    if (pendingEnable) {
      if (outcome.status === 'ok') await ctx.onPendingBirthStepSaved(outcome.user)
      else onBack()
      return
    }
    if (outcome.status === 'ok') {
      haze.show({
        message: t(
          turnsAstrologyOff
            ? 'you.birth.astrology.incomplete.haze'
            : 'settings.saved.haze',
        ),
        tone: 'acknowledged',
        dedupeKey: turnsAstrologyOff
          ? 'settings.astrology-layer.incomplete'
          : 'settings.saved',
        durationMs: 2200,
        throttleMs: 1500,
      })
    }
    onBack()
  }

  return (
    <DetailShell
      crumb={t('you.birth.header')}
      onBack={onBack}
      backLabel={t('you.settings.action.back')}
    >
      <DetailTitle aside={t('you.birth.time.prompt')}>{t('you.birth.time.label')}</DetailTitle>
      <View style={styles.stepperWrap}>
        <TimeStepper
          hour={input.hour}
          minute={input.minute}
          onChangeHour={input.setHour}
          onChangeMinute={input.setMinute}
          onClear={input.clear}
          hourLabel={t('you.birth.time.hour')}
          minuteLabel={t('you.birth.time.minute')}
          clearLabel={t('you.birth.time.clear')}
        />
      </View>
      <View style={detailStyles.actionBlock}>
        <Button
          label={t('you.settings.action.save')}
          loading={saving}
          disabled={pendingEnable && input.normalizedValue === null}
          onPress={() => {
            void handleSave()
          }}
        />
      </View>
    </DetailShell>
  )
}
