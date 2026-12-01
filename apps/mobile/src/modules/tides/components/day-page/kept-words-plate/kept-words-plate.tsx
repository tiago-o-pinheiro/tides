import { Text, View } from 'react-native'
import { sizes } from '@tides/styleguide'
import { Plate, QuietAction } from '@tides/ui'
import { useTheme } from '@tides/ui/theme'
import { discardKeptWords, type KeptWordsOnDay } from '../../../../../core/services/cache'
import { useTranslate } from '../../../../language'
import { DayWords } from '../day-words'
import { stylesFor } from './styles'

const LABEL_CEILING = sizes.field.fontScaleCeiling.note
const WORDS_LINES = sizes.dayPage.wordsLines

type KeptWordsPlateProps = {
  kept: KeptWordsOnDay
  onContinue?: ((kept: KeptWordsOnDay) => void) | undefined
}

export const KeptWordsPlate = ({ kept, onContinue }: KeptWordsPlateProps) => {
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  const t = useTranslate()

  return (
    <Plate>
      <Text style={styles.line} maxFontSizeMultiplier={LABEL_CEILING}>
        {t('day.kept.line')}
      </Text>
      <View style={styles.words}>
        <DayWords
          text={kept.note}
          wholeUpTo={WORDS_LINES.reopenedWhole}
          clampTo={WORDS_LINES.reopenedClamp}
          readMoreLabel={t('day.read-all')}
          selectable
          surface="plate"
        />
      </View>
      <View style={styles.actions}>
        {onContinue ? (
          <QuietAction tone="secondary" label={t('day.kept.continue')} onPress={() => onContinue(kept)} />
        ) : null}
        <QuietAction
          tone="tertiary"
          surface="plate"
          label={t('day.kept.discard')}
          accessibilityLabel={t('day.kept.discard.a11y')}
          onPress={() => discardKeptWords(kept.ids)}
        />
      </View>
    </Plate>
  )
}
