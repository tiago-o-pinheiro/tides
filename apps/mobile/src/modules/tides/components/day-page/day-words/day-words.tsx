import { type ReactNode } from 'react'
import { Text, View } from 'react-native'
import { opacity, sizes, typography } from '@tides/styleguide'
import { ChromeGlyph, QuietAction } from '@tides/ui'
import { useTheme } from '@tides/ui/theme'
import { useGridLineHeight } from './hooks/use-grid-line-height'
import { useWholeHeight } from './hooks/use-whole-height'
import { useWordsClamp } from './hooks/use-words-clamp'
import { useWordsUnfold, type UnfoldStage } from './hooks/use-words-unfold'
import { stylesFor } from './styles'
import { UnfoldingAction } from './unfolding-action'
import { UnfoldingBox } from './unfolding-box'
import { UnfoldingLine } from './unfolding-line'
import { UnfoldingMore } from './unfolding-more'

const PROSE_CEILING = sizes.fontScaleCeiling.body

type DayWordsProps = {
  text: string
  wholeUpTo: number
  clampTo: number
  readMoreLabel: string
  selectable?: boolean
  surface?: 'canvas' | 'plate'
  voice?: 'page' | 'reading'
  more?: ReactNode
  fold?: 'falloff' | 'plain'
}

const VOICE_TOKEN = { page: 'reading', reading: 'voice' } as const

const FALLOFF_TAIL = opacity.wordsFalloff.slice(-2)

const falloffAt = (index: number, count: number): number => {
  if (index >= count) return 0
  const fromEnd = count - index
  if (fromEnd > FALLOFF_TAIL.length) return 1
  return FALLOFF_TAIL[FALLOFF_TAIL.length - fromEnd] ?? 1
}

const linesShown = (
  lines: readonly string[] | null,
  clamps: boolean,
  stage: UnfoldStage,
  clampTo: number,
): readonly string[] | null => {
  if (lines === null || !clamps) return null
  if (stage === 'open') return null
  if (stage === 'folded') return lines.slice(0, clampTo)
  return lines
}

const openHeightOf = (
  lines: readonly string[] | null,
  rowHeight: number | null,
  wholeHeight: number | null,
): number | null => {
  if (lines === null || rowHeight === null) return wholeHeight
  return lines.length * rowHeight
}

export const DayWords = ({
  text,
  wholeUpTo,
  clampTo,
  readMoreLabel,
  selectable = false,
  surface = 'canvas',
  voice = 'page',
  more,
  fold = 'falloff',
}: DayWordsProps) => {
  const { scheme, colors } = useTheme()
  const styles = stylesFor(scheme)
  const { lineHeight, rowHeight } = useGridLineHeight(typography[VOICE_TOKEN[voice]].lineHeight, PROSE_CEILING)
  const { lines, clamps, handleTextLayout } = useWordsClamp({ wholeUpTo })
  const { wholeHeight, handleWholeLayout } = useWholeHeight()
  const { stage, progress, unfold } = useWordsUnfold()
  const wordsStyle = [styles[voice], { lineHeight }]
  const shownLines = linesShown(lines, clamps, stage, clampTo)
  const unfolding = stage === 'unfolding'
  const glyphInk = fold === 'plain' ? colors.text.secondary : surface === 'plate' ? colors.text.tertiaryOnSurface : colors.text.tertiary

  const hasMore = more !== undefined && more !== null
  const showPlainAction = hasMore && stage === 'folded' && lines !== null
  const revealed = hasMore && stage !== 'folded' ? <UnfoldingMore progress={progress}>{more}</UnfoldingMore> : null

  const action = (
    <QuietAction
      tone={fold === 'plain' ? 'secondary' : 'tertiary'}
      surface={surface}
      label={readMoreLabel}
      onPress={unfold}
      trailing={<ChromeGlyph name="unfold" size={sizes.dayPage.unfoldGlyph} color={glyphInk} />}
    />
  )

  return (
    <View>
      <Text
        style={[wordsStyle, styles.ghost]}
        onTextLayout={handleTextLayout}
        onLayout={handleWholeLayout}
        maxFontSizeMultiplier={PROSE_CEILING}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        pointerEvents="none"
      >
        {text}
      </Text>
      {shownLines ? (
        <UnfoldingBox progress={progress} unfolding={unfolding} openHeight={openHeightOf(lines, rowHeight, wholeHeight)}>
          <View accessible accessibilityLabel={text}>
            {shownLines.map((line, index) => (
              <UnfoldingLine key={index} progress={progress} restingOpacity={fold === 'plain' ? 1 : falloffAt(index, clampTo)}>
                <Text
                  style={wordsStyle}
                  selectable={selectable}
                  numberOfLines={1}
                  ellipsizeMode="clip"
                  maxFontSizeMultiplier={PROSE_CEILING}
                >
                  {line}
                </Text>
              </UnfoldingLine>
            ))}
          </View>
          <UnfoldingAction progress={progress} leaving={unfolding}>
            {action}
          </UnfoldingAction>
        </UnfoldingBox>
      ) : (
        <>
          <Text
            style={wordsStyle}
            selectable={selectable}
            {...(lines !== null ? {} : { numberOfLines: clampTo })}
            maxFontSizeMultiplier={PROSE_CEILING}
          >
            {text}
          </Text>
          {showPlainAction ? <View style={styles.plainAction}>{action}</View> : null}
        </>
      )}
      {revealed}
    </View>
  )
}
