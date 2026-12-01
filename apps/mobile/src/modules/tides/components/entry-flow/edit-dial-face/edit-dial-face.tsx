import { StyleSheet, View } from 'react-native'
import { spacing } from '@tides/styleguide'
import { MoonDial } from '../../../../../common/components'
import { useTranslate } from '../../../../language'
import { MOOD_WORD_COLOR_IDX } from '../../../tides.layout'

type EditDialFaceProps = {
  moodWords: readonly string[]
  mood: number | null
  onChange: (mood: number) => void
  onHoldComplete: () => void
}

const styles = StyleSheet.create({
  face: {
    flex: 1,
    paddingTop: spacing[6],
  },
})

export const EditDialFace = ({ moodWords, mood, onChange, onHoldComplete }: EditDialFaceProps) => {
  const t = useTranslate()

  return (
    <View style={styles.face}>
      <MoonDial
        moodWords={moodWords}
        moodColorIdxList={MOOD_WORD_COLOR_IDX}
        value={mood}
        promptText={t('entry.step0.dial-prompt')}
        hintIdleText={t('entry.step0.dial-hint-idle')}
        hintChosenText={t('entry.step0.dial-hint-chosen')}
        hintHoldingText={t('entry.step0.dial-hint-holding')}
        onChange={onChange}
        onHoldComplete={onHoldComplete}
        bottomReserve={spacing[10]}
      />
    </View>
  )
}
