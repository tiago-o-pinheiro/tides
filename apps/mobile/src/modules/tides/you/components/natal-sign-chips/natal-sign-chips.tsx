import { StyleSheet, Text, View } from 'react-native'
import type { TranslationKey } from '@tides/translations'
import { radius, sizes, spacing, typography } from '@tides/styleguide'
import { Glyph } from '@tides/ui'
import { byScheme, useTheme } from '@tides/ui/theme'
import { useCappedLineHeight } from '../../../../../common/hooks/use-capped-line-height'
import { useTranslate } from '../../../../language'
import type { NatalMovement } from '../../lib/compose-natal'
import { SIGN_NAME_KEY } from '../../lib/sign-name-key'

type NatalSignChipsProps = {
  movements: readonly NatalMovement[]
}

const FACTOR_KEY: Record<NatalMovement['factor'], TranslationKey> = {
  sun: 'astro.planet.sun',
  moon: 'astro.planet.moon',
  asc: 'notice.sky.angle.asc',
}

const stylesFor = byScheme((colors) =>
  StyleSheet.create({
    row: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: spacing[2],
    },
    chip: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing[2],
      paddingVertical: spacing[2],
      paddingHorizontal: spacing[3],
      borderRadius: radius.full,
      backgroundColor: colors.surface.chip,
    },
    label: {
      ...typography.action,
      color: colors.text.secondary,
    },
  }),
)

export const NatalSignChips = ({ movements }: NatalSignChipsProps) => {
  const { scheme, colors } = useTheme()
  const styles = stylesFor(scheme)
  const t = useTranslate()
  const lineHeight = useCappedLineHeight(
    typography.action.lineHeight,
    sizes.fontScaleCeiling.title,
  )

  return (
    <View style={styles.row}>
      {movements.map((movement) => (
        <View key={movement.factor} style={styles.chip}>
          <View
            pointerEvents="none"
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
          >
            <Glyph
              name={movement.signGlyph}
              size={sizes.astro.chipGlyph}
              color={colors.text.secondary}
            />
          </View>
          <Text
            style={[styles.label, { lineHeight }]}
            maxFontSizeMultiplier={sizes.fontScaleCeiling.title}
          >
            {`${t(FACTOR_KEY[movement.factor])} · ${t(SIGN_NAME_KEY[movement.signGlyph])}`}
          </Text>
        </View>
      ))}
    </View>
  )
}
