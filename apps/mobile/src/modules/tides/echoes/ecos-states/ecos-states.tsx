import { Text, View, useWindowDimensions } from 'react-native'
import Animated from 'react-native-reanimated'
import { layout, sizes, typography } from '@tides/styleguide'
import { Button, EmptyState, ExplainRow, QuietAction } from '@tides/ui'
import { useTheme } from '@tides/ui/theme'
import { CellFrame } from '../../../../common/components/cell-image'
import { useNowBand } from '../../../../common/hooks/use-now-band'
import { useCappedLineHeight } from '../../../../common/hooks/use-capped-line-height'
import { useReduceMotion } from '../../../../common/hooks/use-reduce-motion'
import { useTranslate } from '../../../language'
import { diaryFadeEntering } from '../../lib/diary-entering'
import { exitKeyframe } from '../../lib/exit-keyframe'
import { stylesFor } from './styles'

export type EcosStateProps = {
  kind: 'loading' | 'empty' | 'error'
  onRetry?: () => void
  readingsOff?: boolean
  onOpenReadingSettings?: () => void
}

export const EcosState = ({ kind, onRetry, readingsOff = false, onOpenReadingSettings }: EcosStateProps) => {
  const t = useTranslate()
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  const reduceMotion = useReduceMotion()
  const band = useNowBand()
  const { width: windowWidth } = useWindowDimensions()
  const softLineHeight = useCappedLineHeight(typography.voiceSmall.lineHeight, sizes.fontScaleCeiling.body)

  if (kind === 'empty') {
    return (
      <View>
        <EmptyState
          title={t('echoes.empty.title')}
          body={t(readingsOff ? 'echoes.empty.readings-off' : 'echoes.empty.lead')}
          figure={
            <View style={{ width: Math.min(sizes.emptyState.maxWidth, windowWidth - layout.screenGutter * 2) }}>
              <CellFrame
                cell={{ band, word: 'sinpalabra' }}
                aspectRatio={sizes.cellImage.frameAspect}
                radius={sizes.cellImage.frameRadius}
              />
            </View>
          }
          {...(readingsOff && onOpenReadingSettings
            ? { action: <Button variant="secondary" size="compact" label={t('echoes.empty.readings-settings')} onPress={onOpenReadingSettings} /> }
            : {})}
        />
        {readingsOff ? null : (
          <View style={styles.explainRows}>
            <ExplainRow glyph="theme" title={t('echoes.empty.themes.title')} line={t('echoes.empty.themes.body')} />
            <ExplainRow glyph="thread" title={t('echoes.noticed.title')} line={t('echoes.empty.noticed.body')} />
            <ExplainRow glyph="letter" title={t('echoes.empty.letter.title')} line={t('echoes.empty.letter.body')} />
          </View>
        )}
      </View>
    )
  }

  if (kind === 'error') {
    return (
      <View>
        <Text
          style={[styles.softMessage, { lineHeight: softLineHeight }]}
          maxFontSizeMultiplier={sizes.fontScaleCeiling.body}
        >
          {t('echoes.error')}
        </Text>
        <View style={styles.retry}>
          <QuietAction tone="secondary" label={t('echoes.retry')} {...(onRetry ? { onPress: onRetry } : {})} />
        </View>
      </View>
    )
  }

  return (
    <Animated.View
      entering={diaryFadeEntering(reduceMotion)}
      {...(reduceMotion ? {} : { exiting: exitKeyframe })}
    >
      <Text
        style={[styles.softMessage, { lineHeight: softLineHeight }]}
        maxFontSizeMultiplier={sizes.fontScaleCeiling.body}
      >
        {t('echoes.loading')}
      </Text>
    </Animated.View>
  )
}
