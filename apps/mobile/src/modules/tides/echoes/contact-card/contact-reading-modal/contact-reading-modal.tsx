import { Text, View } from 'react-native'
import { sizes } from '@tides/styleguide'
import { Glyph } from '@tides/ui'
import { PopupSheet } from '../../../../../common/components'
import { useTranslate } from '../../../../language'
import type { ContactIdentity } from '../../lib/build-contact-identity'
import { NAME_SCALE_CEILING } from '../constants'
import { stylesFor } from './styles'
import { useTheme } from '@tides/ui/theme'

type ContactReadingModalProps = {
  visible: boolean
  onClose: () => void
  eyebrow: string
  identity: ContactIdentity
  date: string | null
  title: string
  body: string
}

export const ContactReadingModal = ({
  visible,
  onClose,
  eyebrow,
  identity,
  date,
  title,
  body,
}: ContactReadingModalProps) => {
  const { colors, scheme } = useTheme()
  const styles = stylesFor(scheme)
  const t = useTranslate()
  const popupIdentity = (
    <>
      <Text style={styles.eyebrow} maxFontSizeMultiplier={NAME_SCALE_CEILING}>
        {eyebrow}
      </Text>
      <View style={styles.name}>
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
    </>
  )
  const a11yLabel = [eyebrow, identity.spoken, date, title]
    .filter((part): part is string => part !== null)
    .join('. ')

  return (
    <PopupSheet
      visible={visible}
      onClose={onClose}
      emblem={
        <Glyph
          name={identity.planetGlyph}
          size={sizes.almanac.sheetEmblem}
          color={colors.text.tertiary}
        />
      }
      identity={popupIdentity}
      title={title}
      body={body}
      a11yLabel={a11yLabel}
      closeA11yLabel={t('popup.action.close')}
    />
  )
}
