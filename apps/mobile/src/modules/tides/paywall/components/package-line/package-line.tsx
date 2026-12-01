import { Pressable, StyleSheet, Text, View } from 'react-native'
import Animated from 'react-native-reanimated'
import { radius, spacing, typography } from '@tides/styleguide'
import { usePackageLine } from './hooks/use-package-line'
import type { PackageLineProps } from './package-line.types'
import { byScheme, useTheme } from '@tides/ui/theme'

export const PackageLine = ({
  name,
  price,
  sub,
  caption,
  selected,
  onSelect,
  accessibilityLabel,
}: PackageLineProps) => {
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  const {
    washStyle,
    cardBorderStyle,
    ringStyle,
    dotStyle,
    handlePressIn,
    handlePressOut,
    handlePress,
  } = usePackageLine({ selected, onSelect })

  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      accessibilityLabel={accessibilityLabel}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onPress={handlePress}
      style={styles.row}
    >
      <Animated.View
        pointerEvents="none"
        style={[StyleSheet.absoluteFill, styles.wash, washStyle]}
      />
      <Animated.View
        pointerEvents="none"
        style={[StyleSheet.absoluteFill, styles.card, cardBorderStyle]}
      />
      <Animated.View
        style={[styles.radioRing, ringStyle]}
        pointerEvents="none"
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        <Animated.View style={[styles.radioDot, dotStyle]} />
      </Animated.View>
      <View style={styles.textColumn}>
        <Text
          style={[styles.name, !selected && styles.dim]}
          maxFontSizeMultiplier={1.4}
        >
          {name}
        </Text>
        {sub ? (
          <Text style={styles.sub} maxFontSizeMultiplier={1.6}>
            {sub}
          </Text>
        ) : null}
        {caption ? (
          <Text style={styles.caption} maxFontSizeMultiplier={1.6}>
            {caption}
          </Text>
        ) : null}
      </View>
      <Text
        style={[styles.price, !selected && styles.dim]}
        maxFontSizeMultiplier={1.4}
      >
        {price}
      </Text>
    </Pressable>
  )
}

const stylesFor = byScheme((colors, scheme) => StyleSheet.create({
  row: {
    minHeight: spacing[13],
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing[5],
    paddingHorizontal: spacing[6],
    borderRadius: radius.lg,
    overflow: 'hidden',
  },
  wash: {
    backgroundColor: colors.material.cardWashPress,
    borderRadius: radius.lg,
  },
  card: {
    borderWidth: 1,
    borderRadius: radius.lg,
  },
  radioRing: {
    width: 16,
    height: 16,
    borderRadius: radius.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing[3],
  },
  radioDot: {
    width: 7,
    height: 7,
    borderRadius: radius.full,
    backgroundColor: scheme === 'light' ? colors.sage.ink : colors.sage.emph,
  },
  textColumn: {
    flex: 1,
  },
  name: {
    ...typography.action,
    color: colors.text.primary,
  },
  price: {
    ...typography.paywallPrice,
    fontVariant: ['tabular-nums'],
    color: colors.text.primary,
  },
  dim: {
    color: colors.text.secondary,
  },
  sub: {
    ...typography.label,
    fontVariant: ['tabular-nums'],
    color: colors.text.tertiary,
    marginTop: spacing[1],
  },
  caption: {
    ...typography.label,
    color: colors.text.placeholder,
    marginTop: spacing[1],
  },
}))
