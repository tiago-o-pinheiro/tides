import { forwardRef } from 'react'
import { StyleSheet, Text, TextInput, View } from 'react-native'
import Animated from 'react-native-reanimated'
import { sizes, spacing, typography } from '@tides/styleguide'
import {
  useOnbTheme,
} from '../../../modules/onboarding/components/onboarding.theme'
import { HairlineField } from '../../../modules/tides/shared/components/hairline-field'
import { useNoteReveal } from '../../hooks/use-note-reveal'
import { type FormFieldProps } from './form-field.types'

export const FormField = forwardRef<TextInput, FormFieldProps>(
  (
    {
      mode,
      label,
      trailing,
      hint,
      hintAppendix,
      announceHint = false,
      align = 'left',
      measure,
      textStyle,
      ...rest
    },
    ref,
  ) => {
    const th = useOnbTheme(mode)
    const { entering, exiting } = useNoteReveal()
    const centred = align === 'center'
    const noteStyle = [
      typography.label,
      centred ? styles.centredNote : null,
      { color: announceHint ? th.ink : th.inkSecondary },
    ]

    const column = (
      <>
        {label ? (
          <View
            style={[
              styles.labelRow,
              centred && !trailing ? styles.labelRowCentred : null,
            ]}
          >
            <Text
              maxFontSizeMultiplier={sizes.field.fontScaleCeiling.label}
              style={[typography.label, { color: th.inkSecondary }]}
            >
              {label}
            </Text>
            {trailing}
          </View>
        ) : null}

        <HairlineField
          ref={ref}
          mode={mode}
          align={align}
          textStyle={textStyle}
          {...rest}
        />
      </>
    )

    return (
      <View style={styles.root}>
        {measure === undefined ? (
          column
        ) : (
          <View style={[styles.measured, { maxWidth: measure }]}>{column}</View>
        )}

        {hint ? (
          <View
            style={styles.hint}
            accessibilityRole={announceHint ? 'alert' : undefined}
            accessibilityLiveRegion={announceHint ? 'polite' : 'none'}
          >
            <Animated.Text
              key={hint}
              entering={entering}
              exiting={exiting}
              maxFontSizeMultiplier={sizes.field.fontScaleCeiling.note}
              style={noteStyle}
            >
              {hint}
            </Animated.Text>
            {hintAppendix ? (
              <Animated.Text
                key={hintAppendix}
                entering={entering}
                exiting={exiting}
                maxFontSizeMultiplier={sizes.field.fontScaleCeiling.note}
                style={noteStyle}
              >
                {hintAppendix}
              </Animated.Text>
            ) : null}
          </View>
        ) : null}
      </View>
    )
  },
)

FormField.displayName = 'FormField'

const styles = StyleSheet.create({
  root: {
    width: '100%',
    alignSelf: 'stretch',
  },
  measured: {
    width: '100%',
    alignSelf: 'center',
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginBottom: spacing[1],
  },
  labelRowCentred: {
    justifyContent: 'center',
  },
  centredNote: {
    textAlign: 'center',
  },
  hint: {
    marginTop: spacing[2],
  },
})
