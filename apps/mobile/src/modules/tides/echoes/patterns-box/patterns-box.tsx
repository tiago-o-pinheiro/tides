import { View } from 'react-native'
import Animated from 'react-native-reanimated'
import { type Models } from '@tides/models'
import { BoxRule, BoxHeader, Plate } from '@tides/ui'
import { useTheme } from '@tides/ui/theme'
import { useTranslate } from '../../../language'
import { sectionMotion } from '../section-motion'
import { type SectionMotionProps } from '../section-motion.types'
import { PatternFinding } from './pattern-finding'
import { stylesFor } from './styles'

type PatternsBoxProps = SectionMotionProps & {
  findings: readonly Models.InsightItem[]
}

export const PatternsBox = ({ findings, entering, layout }: PatternsBoxProps) => {
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  const t = useTranslate()
  if (findings.length === 0) return null

  return (
    <Animated.View {...sectionMotion({ entering, layout })}>
      <Plate>
        <View style={styles.body}>
          <BoxHeader title={t('echoes.repeats.title')} sub={t('echoes.repeats.sub')} />
          <View>
            {findings.map((finding, index) => (
              <View key={finding.id}>
                {index === 0 ? null : <BoxRule />}
                <PatternFinding finding={finding} />
              </View>
            ))}
          </View>
        </View>
      </Plate>
    </Animated.View>
  )
}
