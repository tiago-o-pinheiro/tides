import { Text, View } from 'react-native'
import { natalWheelBy } from '@tides/styleguide'
import { Glyph } from '@tides/ui'
import { SIGN_ORDER } from '../../../../tides.layout'
import { SIGN_GLYPH } from './sign-glyph'
import { type NatalWheelModel, wheelOrientation } from '../lib/wheel-model'
import { SIGN_MIDPOINT_LONGITUDES, wheelPoint } from '../lib/wheel-points'
import { stylesFor } from './styles'
import { useTheme } from '@tides/ui/theme'

type WheelMarksProps = {
  model: NatalWheelModel
  size: number
}

export const WheelMarks = ({ model, size }: WheelMarksProps) => {
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  const wheel = natalWheelBy[scheme]
  const frame = { size, orientation: wheelOrientation(model) }

  const seat = (longitude: number, fraction: number, slot: number) => {
    const at = wheelPoint(frame, longitude, fraction)
    return { left: at.x - slot / 2, top: at.y - slot / 2, width: slot, height: slot }
  }

  const axisMarks = [
    { label: 'AC', longitude: model.ascendant },
    { label: 'MC', longitude: model.midheaven },
  ]

  return (
    <View
      style={styles.overlay}
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {SIGN_MIDPOINT_LONGITUDES.map((longitude, index) => {
        const sign = SIGN_ORDER[index]
        if (!sign) return null
        return (
          <View
            key={`sign-${longitude}`}
            style={[
              styles.mark,
              seat(longitude, wheel.radiusFraction.signGlyph, wheel.glyphSize.sign),
            ]}
          >
            <Glyph
              name={SIGN_GLYPH[sign]}
              size={wheel.glyphSize.sign}
              color={styles.signInk.color}
            />
          </View>
        )
      })}

      {model.bodies.map((body) => (
        <View
          key={`glyph-${body.key}`}
          style={[
            styles.mark,
            seat(body.longitude, wheel.radiusFraction.bodyGlyph, wheel.glyphSize.body),
          ]}
        >
          <Glyph
            name={body.key}
            size={wheel.glyphSize.body}
            color={styles.bodyInk.color}
          />
        </View>
      ))}

      {axisMarks.map(({ label, longitude }) =>
        longitude === null ? null : (
          <View
            key={label}
            style={[
              styles.mark,
              seat(longitude, wheel.radiusFraction.axisMark, wheel.axisMarkSlot),
            ]}
          >
            <Text allowFontScaling={false} style={styles.axisLabel}>
              {label}
            </Text>
          </View>
        ),
      )}
    </View>
  )
}
