import { StyleSheet, View } from 'react-native'
import Animated from 'react-native-reanimated'
import { spacing } from '@tides/styleguide'
import { QuietAction } from '@tides/ui'
import { useSupportOfferReveal } from './hooks/use-support-offer-reveal'

type SupportOfferProps = {
  label: string
  accessibilityLabel: string
  onPress: () => void
  align?: 'center' | 'start'
  inset?: 'arrival' | 'flush'
}

export const SupportOffer = ({
  label,
  accessibilityLabel,
  onPress,
  align = 'center',
  inset = 'arrival',
}: SupportOfferProps) => {
  const { entering, exiting } = useSupportOfferReveal()
  const alignment = align === 'start' ? styles.start : styles.centre

  return (
    <Animated.View entering={entering} exiting={exiting} style={[styles.root, inset === 'flush' ? styles.flush : null, alignment]}>
      <View style={alignment}>
        <QuietAction
          tone="sage"
          label={label}
          accessibilityLabel={accessibilityLabel}
          onPress={onPress}
        />
      </View>
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  root: {
    width: '100%',
    marginTop: spacing[8],
  },
  flush: {
    marginTop: 0,
  },
  centre: {
    alignItems: 'center',
  },
  start: {
    alignItems: 'flex-start',
  },
})
