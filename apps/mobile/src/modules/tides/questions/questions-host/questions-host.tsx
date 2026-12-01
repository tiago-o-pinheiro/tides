import { useCallback, useEffect, useState } from 'react'
import { StyleSheet } from 'react-native'
import Animated from 'react-native-reanimated'
import { type TimeOfDay } from '@tides/astro'
import { AtmosphereBackground, useHaze } from '../../../../common/components'
// The one write this tree makes that is not the response: the affirmative act
// itself, sent the moment it is pressed and never awaited, so the surface hands
// over to the first question on the same frame.
import { commitQuestionsConsent } from '../../../../core/services/questions'
import { useTranslate } from '../../../language'
import { useSurfaceTransition } from '../../../../common/hooks/use-surface-transition'
import { QUESTION_ITEMS } from '../questions.items'
import type { QuestionsExit } from '../questions.types'
import { QuestionsFlow } from './questions-flow'
import { useBackgroundDismiss } from './hooks/use-background-dismiss'
import { useRecordResponse } from './hooks/use-record-response'
import { byScheme, useTheme } from '@tides/ui/theme'

type QuestionsHostProps = {
  open: boolean
  // The surface that opens the flow chooses which door it opens on. Nothing in
  // this tree reads it: no file under `questions/` may reach the network, the
  // cache or storage, and `nothing-is-written.spec.ts` holds that shut.
  showIntro: boolean
  onClose: () => void
  timeOfDay?: TimeOfDay
}

export const QuestionsHost = ({
  open,
  showIntro,
  onClose,
  timeOfDay,
}: QuestionsHostProps) => {
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  const t = useTranslate()
  const haze = useHaze()
  const [leftInBackground, setLeftInBackground] = useState(false)
  const settled = useCallback(() => {}, [])
  const { mounted, surfaceStyle } = useSurfaceTransition({ open, onClosed: settled })

  useEffect(() => {
    if (open) setLeftInBackground(false)
  }, [open])

  const handleBackground = useCallback(() => {
    setLeftInBackground(true)
    onClose()
  }, [onClose])

  useBackgroundDismiss({ enabled: open, onBackground: handleBackground })

  const record = useRecordResponse({ open })

  const handleExit = useCallback(
    (exit: QuestionsExit) => {
      const { reason, answers } = exit
      record(exit)
      if (reason === 'left' && answers.length > 0) {
        haze.show({
          message: t('you.questions.left.haze'),
          tone: 'whisper',
          dedupeKey: 'questions.left',
        })
      }
      onClose()
    },
    [record, haze, t, onClose],
  )

  // Backgrounding takes the flow away without a farewell, and unmounting the
  // flow is what discards the in-memory buffer (spec §7.4).
  if (!mounted || (leftInBackground && !open)) return null

  return (
    <Animated.View
      pointerEvents={open ? 'auto' : 'none'}
      style={[styles.host, surfaceStyle]}
    >
      <AtmosphereBackground {...(timeOfDay ? { timeOfDay } : {})}>
        <QuestionsFlow
          open={open}
          items={QUESTION_ITEMS}
          showIntro={showIntro}
          onConsent={commitQuestionsConsent}
          onExit={handleExit}
        />
      </AtmosphereBackground>
    </Animated.View>
  )
}

const stylesFor = byScheme((colors) => StyleSheet.create({
  host: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.background.base,
    zIndex: 6,
  },
}))
