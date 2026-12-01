import { StyleSheet, Text, View } from 'react-native'
import { layout, sizes, spacing, typography } from '@tides/styleguide'
import { byScheme, useTheme } from '@tides/ui/theme'
import { IntensityFill } from '../../../../../common/components'
import { useCappedLineHeight } from '../../../../../common/hooks/use-capped-line-height'
import { useTranslate } from '../../../../language'

type IntensityFaceProps = {
  value: number
  onChange: (value: number) => void
  labels: readonly string[]
}

const HEADING_CEILING = sizes.fontScaleCeiling.display
const SUB_CEILING = sizes.field.fontScaleCeiling.note

const stylesFor = byScheme((colors) => StyleSheet.create({
  face: {
    flex: 1,
    paddingTop: spacing[8],
  },
  heading: {
    ...typography.title2,
    color: colors.text.primary,
    paddingHorizontal: layout.screenGutter,
  },
  sub: {
    ...typography.body,
    color: colors.text.secondary,
    paddingHorizontal: layout.screenGutter,
    marginTop: spacing[2],
  },
  wave: {
    marginTop: spacing[14],
  },
}))

export const IntensityFace = ({ value, onChange, labels }: IntensityFaceProps) => {
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  const t = useTranslate()
  const headingLineHeight = useCappedLineHeight(typography.title2.lineHeight, HEADING_CEILING)
  const subLineHeight = useCappedLineHeight(typography.body.lineHeight, SUB_CEILING)

  return (
    <View style={styles.face}>
      <Text
        style={[styles.heading, { lineHeight: headingLineHeight }]}
        accessibilityRole="header"
        maxFontSizeMultiplier={HEADING_CEILING}
      >
        {t('entry.intensity.title')}
      </Text>
      <Text style={[styles.sub, { lineHeight: subLineHeight }]} maxFontSizeMultiplier={SUB_CEILING}>
        {t('entry.intensity.sub')}
      </Text>
      <View style={styles.wave}>
        <IntensityFill
          value={value}
          onChange={onChange}
          labels={labels}
          accessibilityLabel={t('entry.intensity.title')}
        />
      </View>
    </View>
  )
}
