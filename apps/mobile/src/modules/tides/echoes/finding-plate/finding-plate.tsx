import { Fragment, type ComponentProps } from 'react'
import { Text, View } from 'react-native'
import Animated from 'react-native-reanimated'
import { useTranslate } from '../../../language'
import { EcoRubric } from '../eco-rubric'
import { AlmanacPlate } from '../ledger-plate'
import { BODY_SCALE_CEILING, EYEBROW_SCALE_CEILING, FINDING_BODY_MAX_LINES } from './constants'
import { stylesFor } from './styles'
import { useTheme } from '@tides/ui/theme'

type Entering = NonNullable<ComponentProps<typeof Animated.View>['entering']>

export type FindingPlateProps = {
  bodies: readonly string[]
  rubricEntering: Entering
  cardEntering: Entering
}

export const FindingPlate = ({ bodies, rubricEntering, cardEntering }: FindingPlateProps) => {
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  const t = useTranslate()
  if (bodies.length === 0) return null

  const eyebrow = t(
    bodies.length === 1 ? 'notice.patterns.eyebrow' : 'notice.patterns.eyebrow.plural',
  )

  return (
    <Fragment>
      <Animated.View entering={rubricEntering} style={styles.rubric}>
        <EcoRubric labelKey="notice.patterns.rubric" />
      </Animated.View>

      {bodies.map((body, index) => (
        <Animated.View
          key={`${index}:${body}`}
          entering={cardEntering}
          style={index === 0 ? styles.card : styles.otherCard}
        >
          <View accessible accessibilityLabel={index === 0 ? `${eyebrow}. ${body}` : body}>
            <AlmanacPlate variant="raised">
              {index === 0 ? (
                <Text
                  style={styles.eyebrow}
                  numberOfLines={1}
                  maxFontSizeMultiplier={EYEBROW_SCALE_CEILING}
                >
                  {eyebrow}
                </Text>
              ) : null}
              <Text
                style={index === 0 ? styles.body : styles.otherBody}
                numberOfLines={FINDING_BODY_MAX_LINES}
                maxFontSizeMultiplier={BODY_SCALE_CEILING}
              >
                {body}
              </Text>
            </AlmanacPlate>
          </View>
        </Animated.View>
      ))}
    </Fragment>
  )
}
