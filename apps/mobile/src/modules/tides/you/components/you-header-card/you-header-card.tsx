import { useRef } from 'react'
import { Text, View } from 'react-native'
import Animated, { FadeIn } from 'react-native-reanimated'
import { duration, easing, radius, sizes, typography } from '@tides/styleguide'
import { Plate } from '@tides/ui'
import { useTheme } from '@tides/ui/theme'
import { CellFrame } from '../../../../../common/components/cell-image'
import { useCappedLineHeight } from '../../../../../common/hooks/use-capped-line-height'
import { useReduceMotion } from '../../../../../common/hooks/use-reduce-motion'
import type { ImageCell } from '../../../../../common/lib/image-cell'
import { useTranslate } from '../../../../language'
import { stylesFor } from './styles'

const NAME_LINES = 2

type YouHeaderCardProps = {
  cell: ImageCell | null
  name: string
  isLoading: boolean
}

export const YouHeaderCard = ({ cell, name, isLoading }: YouHeaderCardProps) => {
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  const t = useTranslate()
  const reduceMotion = useReduceMotion()
  const startedLoading = useRef(isLoading).current
  const nameLineHeight = useCappedLineHeight(
    typography.title2.lineHeight,
    sizes.fontScaleCeiling.display,
  )
  const title = name.trim() === '' ? t('you.header.fallback') : name
  const fade =
    startedLoading && !reduceMotion
      ? { entering: FadeIn.duration(duration.gentle).easing(easing.gentle) }
      : {}

  return (
    <Plate inset="none">
      {cell === null || isLoading ? (
        <View
          style={styles.placeholder}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        />
      ) : (
        <Animated.View
          key={`${cell.band}/${cell.word}`}
          {...fade}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        >
          <CellFrame
            cell={cell}
            height={sizes.you.headerImage}
            radius={radius['2xl']}
            topOnly
          />
        </Animated.View>
      )}
      <View style={styles.body}>
        <Text
          accessibilityRole="header"
          style={[styles.name, { lineHeight: nameLineHeight }]}
          maxFontSizeMultiplier={sizes.fontScaleCeiling.display}
          numberOfLines={NAME_LINES}
        >
          {title}
        </Text>
        <Text style={styles.sub} maxFontSizeMultiplier={sizes.fontScaleCeiling.body}>
          {t('you.header.sub')}
        </Text>
      </View>
    </Plate>
  )
}
