import { useState } from 'react'
import { Pressable, View } from 'react-native'
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated'
import { type Models } from '@tides/models'
import { duration, easing } from '@tides/styleguide'
import { usePressFade } from '../../../../../common/hooks/use-press-fade'
import { useReduceMotion } from '../../../../../common/hooks/use-reduce-motion'
import { useTranslate } from '../../../../language'
import { ChapterRubric } from '../../../components/chapter-rubric'
import { SetAsideLine } from './set-aside-line'
import { styles } from './styles'

type AwarenessSetAsideProps = {
  items: readonly Models.AwarenessImpression[]
  restoringKeys: readonly string[]
  onRestore: (key: string) => void
}

export const AwarenessSetAside = ({ items, restoringKeys, onRestore }: AwarenessSetAsideProps) => {
  const t = useTranslate()
  const reduceMotion = useReduceMotion()
  const [expanded, setExpanded] = useState(false)
  const { contentStyle, handlePressIn, handlePressOut } = usePressFade()

  const fade = reduceMotion
    ? {}
    : {
        entering: FadeIn.duration(duration.gentle).easing(easing.gentle),
        exiting: FadeOut.duration(duration.gentle).easing(easing.gentle),
      }

  return (
    <Animated.View style={styles.section} {...fade}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        accessibilityHint={t('awareness.set-aside.a11y')}
        onPress={() => setExpanded((previous) => !previous)}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
      >
        <Animated.View style={contentStyle}>
          <ChapterRubric first markTone="cream" tone="tertiary">
            {t('awareness.set-aside.title')}
          </ChapterRubric>
        </Animated.View>
      </Pressable>

      {expanded ? (
        <View style={styles.list}>
          {items.map((impression) => (
            <SetAsideLine
              key={impression.key}
              impression={impression}
              restored={restoringKeys.includes(impression.key)}
              onRestore={onRestore}
            />
          ))}
        </View>
      ) : null}
    </Animated.View>
  )
}
