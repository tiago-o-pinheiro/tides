import { useMemo, type ReactNode } from 'react'
import {
  StyleSheet,
  useWindowDimensions,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native'
import {
  CHOICE_PAIR_GAP,
  CHOICE_PAIR_LINE_ALLOWANCE,
  CHOICE_PAIR_PADDING_VERTICAL,
  choicePairMeasure,
} from '@tides/styleguide'
import { ButtonPairContext } from '@tides/ui'

type ChoicePairProps = {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export const ChoicePair = ({ children, style }: ChoicePairProps) => {
  const { fontScale } = useWindowDimensions()
  const measure = useMemo(
    () => ({
      minHeight: choicePairMeasure(fontScale),
      paddingVertical: CHOICE_PAIR_PADDING_VERTICAL,
      lineAllowance: CHOICE_PAIR_LINE_ALLOWANCE,
    }),
    [fontScale],
  )

  return (
    <ButtonPairContext.Provider value={measure}>
      <View style={[styles.pair, style]}>{children}</View>
    </ButtonPairContext.Provider>
  )
}

const styles = StyleSheet.create({
  pair: {
    alignItems: 'stretch',
    gap: CHOICE_PAIR_GAP,
  },
})
