import { StyleSheet } from 'react-native'
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg'
import { darkColors as colors, shareCard } from '@tides/styleguide'

const STAR_GRADIENT_ID = 'share-star'

export const DeepField = () => (
  <Svg width={shareCard.size.width} height={shareCard.size.height} style={styles.field}>
    <Defs>
      <RadialGradient id={STAR_GRADIENT_ID} cx="50%" cy="50%" r="50%">
        <Stop offset="0%" stopColor={colors.text.primary} stopOpacity={1} />
        <Stop
          offset={shareCard.deepField.star.coreStop}
          stopColor={colors.text.primary}
          stopOpacity={shareCard.deepField.star.coreAlpha}
        />
        <Stop offset="100%" stopColor={colors.text.primary} stopOpacity={0} />
      </RadialGradient>
    </Defs>
    {shareCard.deepField.stars.map((star) => (
      <Circle
        key={`${star.x}-${star.y}`}
        cx={star.x * shareCard.size.width}
        cy={star.y * shareCard.size.height}
        r={star.r}
        fill={`url(#${STAR_GRADIENT_ID})`}
        opacity={star.alpha}
      />
    ))}
  </Svg>
)

const styles = StyleSheet.create({
  field: {
    ...StyleSheet.absoluteFillObject,
  },
})
