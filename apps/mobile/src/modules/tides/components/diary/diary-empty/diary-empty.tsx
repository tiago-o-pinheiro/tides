import { View, useWindowDimensions } from 'react-native'
import { layout, sizes } from '@tides/styleguide'
import { Button, ChromeGlyph, EmptyState } from '@tides/ui'
import { useTheme } from '@tides/ui/theme'
import { CellFrame } from '../../../../../common/components/cell-image'
import { useNowBand } from '../../../../../common/hooks/use-now-band'
import { useTranslate } from '../../../../language'
import { styles } from './styles'

type DiaryEmptyProps = {
  onGoToday: () => void
}

export const DiaryEmpty = ({ onGoToday }: DiaryEmptyProps) => {
  const t = useTranslate()
  const { colors } = useTheme()
  const band = useNowBand()
  const { width } = useWindowDimensions()
  const figureWidth = Math.min(sizes.emptyState.maxWidth, width - layout.screenGutter * 2)
  return (
    <View style={styles.root}>
      <EmptyState
        title={t('journey.empty.line1')}
        body={t('journey.empty.body')}
        figure={
          <View style={{ width: figureWidth }}>
            <CellFrame
              cell={{ band, word: 'sinpalabra' }}
              aspectRatio={sizes.cellImage.frameAspect}
              radius={sizes.cellImage.frameRadius}
            />
          </View>
        }
        action={
          <Button
            label={t('journey.empty.cta')}
            onPress={onGoToday}
            trailingGlyph={<ChromeGlyph name="write" size={sizes.glyph.action} color={colors.text.secondary} />}
          />
        }
      />
    </View>
  )
}
