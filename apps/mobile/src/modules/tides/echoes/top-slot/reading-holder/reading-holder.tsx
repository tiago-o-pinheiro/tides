import { Text } from 'react-native'
import { useTranslate } from '../../../../language'
import { ReadingSlotFrame } from '../reading-slot-frame'
import { stylesFor } from './styles'
import { useTheme } from '@tides/ui/theme'

const HOLDER_SCALE_CEILING = 1.6
const HOLDER_MAX_LINES = 2

/**
 * One quiet line stands where the reading will, so the slot says the reading is
 * being composed rather than saying nothing. It is what `TopSlot`'s polite live
 * region holds while the reading is pending, so the arrival is announced rather
 * than merely drawn. The height it takes is its own, never the reading's.
 */
export const ReadingHolder = () => {
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  const t = useTranslate()

  return (
    <ReadingSlotFrame>
      <Text
        style={styles.line}
        numberOfLines={HOLDER_MAX_LINES}
        maxFontSizeMultiplier={HOLDER_SCALE_CEILING}
      >
        {t('notice.horoscope.pending')}
      </Text>
    </ReadingSlotFrame>
  )
}
