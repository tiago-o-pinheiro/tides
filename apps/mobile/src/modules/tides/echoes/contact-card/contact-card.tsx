import { Pressable, Text, View } from 'react-native'
import Animated from 'react-native-reanimated'
import { sizes } from '@tides/styleguide'
import { Glyph } from '@tides/ui'
import { useReduceMotion } from '../../../../common/hooks/use-reduce-motion'
import { useTranslate } from '../../../language'
import { ConstellationField } from '../../components/constellation-field'
import { AlmanacPlate } from '../ledger-plate'
import type { SkyContact } from '../lib/select-sky-contact'
import { selectSkyEyebrowKey } from '../lib/select-sky-eyebrow'
import { ContactReadingModal } from './contact-reading-modal'
import { BODY_SCALE_CEILING, CONTACT_BODY_MAX_LINES, NAME_SCALE_CEILING } from './constants'
import { useContactCard } from './hooks/use-contact-card'
import { useContactCardPress } from './hooks/use-contact-card-press'
import { stylesFor } from './styles'
import { useTheme } from '@tides/ui/theme'

export type ContactFigure = 'lead' | 'ambient'

export type ContactCardProps = {
  contact: SkyContact
  detail: {
    title: string
    body: string
  }
  figure?: ContactFigure
}

export const ContactCard = ({ contact, detail, figure = 'ambient' }: ContactCardProps) => {
  const { colors, scheme } = useTheme()
  const styles = stylesFor(scheme)
  const t = useTranslate()
  const reduceMotion = useReduceMotion()
  const { identity, body, date } = useContactCard(contact)
  const { open, washStyle, handleOpen, handleClose, handlePressIn, handlePressOut } =
    useContactCardPress(reduceMotion)
  const eyebrowKey = selectSkyEyebrowKey(contact)

  if (eyebrowKey === null || identity === null || body === null) return null

  const eyebrow = t(eyebrowKey)
  const figureSign = 'sign' in contact ? contact.sign : null
  const figureRegister = sizes.almanac.constellation[figure]
  const label = [eyebrow, identity.spoken, date, body]
    .filter((part): part is string => part !== null)
    .join('. ')

  return (
    <View>
      <Pressable
        accessible
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityHint={t('notice.sky.contact.a11y.expand')}
        onPress={handleOpen}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
      >
        <AlmanacPlate>
          <Animated.View style={[styles.wash, washStyle]}>
            {figureSign === null ? null : (
              <ConstellationField
                sign={figureSign}
                size={figureRegister.size}
                dotAlpha={figureRegister.dotAlpha}
                lineAlpha={figureRegister.lineAlpha}
                anchor={sizes.almanac.constellation.anchor}
              />
            )}

            <Text
              style={styles.eyebrow}
              numberOfLines={1}
              maxFontSizeMultiplier={NAME_SCALE_CEILING}
            >
              {eyebrow}
            </Text>

            <View style={styles.name}>
              <View
                style={styles.planetGlyph}
                pointerEvents="none"
                accessibilityElementsHidden
                importantForAccessibility="no-hide-descendants"
              >
                <Glyph
                  name={identity.planetGlyph}
                  size={sizes.almanac.contactGlyph}
                  color={colors.text.secondary}
                />
              </View>
              <Text style={styles.nameText} maxFontSizeMultiplier={NAME_SCALE_CEILING}>
                {identity.a}
              </Text>
              <View
                style={styles.middleGlyph}
                pointerEvents="none"
                accessibilityElementsHidden
                importantForAccessibility="no-hide-descendants"
              >
                <Glyph
                  name={identity.middleGlyph}
                  size={sizes.almanac.contactGlyph}
                  color={colors.text.tertiary}
                />
              </View>
              {identity.b === null ? null : (
                <Text style={styles.nameText} maxFontSizeMultiplier={NAME_SCALE_CEILING}>
                  {identity.b}
                </Text>
              )}
            </View>

            {date === null ? null : (
              <Text style={styles.date} maxFontSizeMultiplier={NAME_SCALE_CEILING}>
                {date}
              </Text>
            )}

            <Text
              style={styles.body}
              numberOfLines={CONTACT_BODY_MAX_LINES}
              maxFontSizeMultiplier={BODY_SCALE_CEILING}
            >
              {body}
            </Text>
          </Animated.View>
        </AlmanacPlate>
      </Pressable>

      <ContactReadingModal
        visible={open}
        onClose={handleClose}
        eyebrow={eyebrow}
        identity={identity}
        date={date}
        title={detail.title}
        body={detail.body}
      />
    </View>
  )
}
