import { useEffect, useState, type ReactNode } from 'react'
import { Platform, StyleSheet, View } from 'react-native'
import { spacing } from '@tides/styleguide'
import { Button, Plate } from '@tides/ui'
import {
  OnbHeading,
  OnbSubhead,
  PairedFooter,
  ScreenScaffold,
} from '../../modules/onboarding/components'
import { useTranslate } from '../../modules/language'
import { patchMe } from '../../modules/tides/you-edits/patch-me'
import { useAuth } from '../services/auth'
import {
  readIosAiPermissionChoice,
  markIosAiPermissionChoice,
  subscribeIosAiPermissionChoice,
} from '../services/prefs/ios-ai-permission'
import { BootWaitingView } from './boot-waiting-view'

type GateState = { userId: string; choice: boolean | null; committedHere?: boolean }

export const IosAiPermissionGate = ({
  userId,
  children,
}: {
  userId: string
  children: ReactNode
}) => {
  const t = useTranslate()
  const { user, profileFresh } = useAuth()
  const [state, setState] = useState<GateState | null>(null)
  const [saving, setSaving] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    if (Platform.OS !== 'ios') return
    let active = true
    const unsubscribe = subscribeIosAiPermissionChoice((changedId, choice) => {
      if (changedId === userId && active) setState({ userId, choice, committedHere: true })
    })
    void readIosAiPermissionChoice(userId).then((choice) => {
      if (active) setState({ userId, choice })
    })
    return () => {
      active = false
      unsubscribe()
    }
  }, [userId])

  if (Platform.OS !== 'ios') return <>{children}</>
  if (state?.userId !== userId) return <BootWaitingView authStatus="authed" />
  // A previous allowance only opens the journal after /me has confirmed the
  // current account preference. An offline cached profile must not start the
  // outbox while another device may have changed that preference.
  if (state.choice === true && (profileFresh || state.committedHere) &&
      user?.aiReflectionsEnabled === true) return <>{children}</>
  // A decline recorded on this iPhone cannot silently become AI-on if the
  // shared account preference was later changed from Android. A cached user
  // is not enough to make that decision while the server is unreachable.
  if (state.choice === false && (profileFresh || state.committedHere) &&
      user?.aiReflectionsEnabled === false) return <>{children}</>
  // When the cached profile is all we have, show the two retryable choices.
  // PATCH must succeed before the journal opens, so an offline launch can
  // recover as soon as the connection returns without a force restart.

  const choose = async (enabled: boolean) => {
    if (saving) return
    setSaving(true)
    setFailed(false)
    try {
      await patchMe({ aiReflectionsEnabled: enabled })
      await markIosAiPermissionChoice(userId, enabled)
      setState({ userId, choice: enabled, committedHere: true })
    } catch {
      // No journal screen or outbox drain may start if the server did not
      // record the choice. The user can retry either equal-weight action.
      setFailed(true)
    } finally {
      setSaving(false)
    }
  }

  return (
    <ScreenScaffold
      mode="dark"
      topInset={spacing[13]}
      heading={<OnbHeading mode="dark">{t('onboarding.ai.title')}</OnbHeading>}
      sub={
        <OnbSubhead mode="dark" role="benefit">
          {t('onboarding.ai.benefit')}
        </OnbSubhead>
      }
      footer={
        <PairedFooter>
          <Button
            variant="secondary"
            label={t('onboarding.ai-permission.allow')}
            onPress={() => void choose(true)}
            disabled={saving}
          />
          <Button
            variant="secondary"
            label={t('onboarding.ai-permission.decline')}
            onPress={() => void choose(false)}
            disabled={saving}
          />
        </PairedFooter>
      }
    >
      <View style={styles.disclosure}>
        <Plate>
          <View style={styles.paragraphs}>
            {t('onboarding.ai-permission.body')
              .split('\n\n')
              .map((paragraph) => (
                <OnbSubhead key={paragraph} mode="dark" role="disclosure">
                  {paragraph}
                </OnbSubhead>
              ))}
          </View>
        </Plate>
      </View>
      {failed ? (
        <View style={styles.note} accessibilityRole="alert">
          <OnbSubhead mode="dark">{t('onboarding.ai-permission.save-failed')}</OnbSubhead>
        </View>
      ) : null}
    </ScreenScaffold>
  )
}

const styles = StyleSheet.create({
  disclosure: {
    paddingHorizontal: spacing[6],
  },
  paragraphs: {
    gap: spacing[4],
  },
  note: {
    paddingHorizontal: spacing[6],
  },
})
