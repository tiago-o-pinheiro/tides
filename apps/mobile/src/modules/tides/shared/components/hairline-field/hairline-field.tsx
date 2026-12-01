import { forwardRef } from 'react'
import {
  StyleSheet,
  TextInput,
  type StyleProp,
  type TextInputProps,
  type TextStyle,
  View,
} from 'react-native'
import Animated from 'react-native-reanimated'
import { FONT_FAMILIES, sizes, spacing, typography } from '@tides/styleguide'
import { keyboardAppearanceFor, useThemePreference } from '../../../../../core/services/theme-preference'
import {
  useOnbTheme,
  type OnbMode,
} from '../../../../onboarding/components/onboarding.theme'
import { useFocusHairline } from './hooks/use-focus-hairline'
import { byScheme, useTheme } from '@tides/ui/theme'


type HairlineFieldProps = Omit<TextInputProps, 'style'> & {
  mode?: OnbMode
  align?: 'left' | 'center'
  textStyle?: StyleProp<TextStyle>
}

export const HairlineField = forwardRef<TextInput, HairlineFieldProps>(
  (
    {
      mode = 'dark',
      align = 'center',
      textStyle,
      onFocus,
      onBlur,
      placeholderTextColor,
      ...rest
    },
    ref,
  ) => {
    const { colors, scheme, isLight } = useTheme()
    const styles = stylesFor(scheme)
    const showsPlaceholder = typeof rest.value === 'string' && rest.value.length === 0
    const th = useOnbTheme(mode)
    const { isPinned } = useThemePreference()
    const { focusStyle, handleFocus, handleBlur } = useFocusHairline({
      onFocus,
      onBlur,
    })

    return (
      <View style={styles.root}>
        <TextInput
          ref={ref}
          keyboardAppearance={keyboardAppearanceFor(scheme, isPinned)}
          {...rest}
          onFocus={handleFocus}
          onBlur={handleBlur}
          maxFontSizeMultiplier={sizes.field.fontScaleCeiling.input}
          placeholderTextColor={placeholderTextColor ?? th.placeholder}
          selectionColor={colors.sage.ink}
          cursorColor={colors.sage.ink}
          style={[
            typography.fieldInput,
            styles.input,
            {
              color: th.ink,
              textAlign: align,
            },
            isLight && showsPlaceholder ? styles.placeholderWeight : null,
            textStyle,
          ]}
        />
        <View style={styles.ruleSlot}>
          <View style={[styles.ruleRest, { backgroundColor: th.underlineRest }]} />
          <Animated.View style={[styles.ruleFocus, focusStyle]} />
        </View>
      </View>
    )
  },
)

HairlineField.displayName = 'HairlineField'

const stylesFor = byScheme((colors) => StyleSheet.create({
  root: {
    width: '100%',
    alignSelf: 'stretch',
  },
  input: {
    width: '100%',
    backgroundColor: 'transparent',
    paddingVertical: spacing[3],
    paddingHorizontal: 0,
    minHeight: sizes.field.minHeight,
    textAlignVertical: 'center',
  },
  placeholderWeight: {
    fontFamily: FONT_FAMILIES.secondary,
  },
  ruleSlot: {
    width: '100%',
    height: sizes.field.ruleSlot,
  },
  ruleRest: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: sizes.field.ruleRest,
  },
  ruleFocus: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: sizes.field.ruleFocus,
    backgroundColor: colors.sage.emph,
  },
}))
