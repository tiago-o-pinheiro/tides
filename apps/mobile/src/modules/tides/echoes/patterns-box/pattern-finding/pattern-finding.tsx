import { Text, View } from 'react-native'
import { type Models } from '@tides/models'
import { sizes, typography } from '@tides/styleguide'
import { useTheme } from '@tides/ui/theme'
import { useCappedLineHeight } from '../../../../../common/hooks/use-capped-line-height'
import { DayDots } from '../../day-dots/day-dots'
import { stylesFor } from './styles'

const BODY_LINES = 4

type PatternFindingProps = {
  finding: Models.InsightItem
}

export const PatternFinding = ({ finding }: PatternFindingProps) => {
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  const lineHeight = useCappedLineHeight(typography.reading.lineHeight, sizes.fontScaleCeiling.body)

  return (
    <View style={styles.finding}>
      <Text
        style={[styles.body, { lineHeight }]}
        numberOfLines={BODY_LINES}
        ellipsizeMode="tail"
        maxFontSizeMultiplier={sizes.fontScaleCeiling.body}
      >
        {finding.body}
      </Text>
      <DayDots evidence={finding.contextJson?.dayEvidence} narrative={finding.body} />
    </View>
  )
}
