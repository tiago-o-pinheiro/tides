import { useCallback, useState } from 'react'
import { Text, View, type LayoutChangeEvent } from 'react-native'
import { sizes } from '@tides/styleguide'
import { ChromeGlyph, type ChromeGlyphName } from '@tides/ui'
import { useTheme } from '@tides/ui/theme'
import { FadingLine } from '../../../../../common/components/popup-scaffold/fading-line'
import { type AuthSheetLineFade } from '../../auth-sheet/auth-sheet.types'
import { FadingBlock } from '../fading-block'
import { stylesFor } from './styles'

const BAND = sizes.readingFade.sheet

export type WhyLinesRow = {
  key: string
  glyph: ChromeGlyphName
  title: string
  body: string
}

type WhyLinesProps = {
  fade: AuthSheetLineFade
  rows: readonly WhyLinesRow[]
  note: string
  selectionColor: string
}

const titleBlockId = (key: string) => `${key}:title`
const bodyBlockId = (key: string) => `${key}:body`

export const whyBandBlockId = (firstRowKey: string) => bodyBlockId(firstRowKey)

export const WhyLines = ({ fade, rows, note, selectionColor }: WhyLinesProps) => {
  const { colors, scheme } = useTheme()
  const styles = stylesFor(scheme)
  const [rowTops, setRowTops] = useState<Readonly<Record<string, number>>>({})
  const { fadesPerLine, geometry, bandLineHeight } = fade

  const handleRowLayout = useCallback(
    (key: string) => (event: LayoutChangeEvent) => {
      const { y } = event.nativeEvent.layout
      setRowTops((current) => (current[key] === y ? current : { ...current, [key]: y }))
    },
    [],
  )

  const rowKeyOf = (blockId: string) => blockId.slice(0, blockId.lastIndexOf(':'))
  const isTitle = (blockId: string) => blockId.endsWith(':title')

  return (
    <>
      {rows.map((row) => (
        <View
          key={row.key}
          accessible
          accessibilityLabel={`${row.title}, ${row.body}`}
          style={styles.row}
          onLayout={handleRowLayout(row.key)}
        >
          <FadingBlock
            geometry={geometry}
            bandLineHeight={bandLineHeight}
            offsetY={rowTops[row.key] ?? 0}
          >
            <View style={styles.box} importantForAccessibility="no-hide-descendants">
              <ChromeGlyph
                name={row.glyph}
                size={sizes.explainRow.glyph}
                color={colors.text.secondary}
              />
            </View>
          </FadingBlock>
          <View style={styles.copy} importantForAccessibility="no-hide-descendants">
            <View onLayout={fade.handleBlockLayout(titleBlockId(row.key))}>
              <Text
                style={fadesPerLine ? [styles.title, styles.ghost] : styles.title}
                onTextLayout={fade.handleTextLayout(titleBlockId(row.key))}
                maxFontSizeMultiplier={sizes.fontScaleCeiling.title}
              >
                {row.title}
              </Text>
            </View>
            <View onLayout={fade.handleBlockLayout(bodyBlockId(row.key))}>
              <Text
                style={fadesPerLine ? [styles.sub, styles.ghost] : styles.sub}
                onTextLayout={fade.handleTextLayout(bodyBlockId(row.key))}
                maxFontSizeMultiplier={sizes.fontScaleCeiling.body}
              >
                {row.body}
              </Text>
            </View>
          </View>
        </View>
      ))}

      <FadingBlock geometry={geometry} bandLineHeight={bandLineHeight} offsetY={0}>
        <Text selectable selectionColor={selectionColor} style={styles.note}>
          {note}
        </Text>
      </FadingBlock>

      {fadesPerLine
        ? fade.lines.map((line, index) => {
            const isRowTitle = isTitle(line.blockId)
            const rowTop = rowTops[rowKeyOf(line.blockId)] ?? 0
            return (
              <FadingLine
                key={`${line.blockId}:${index}`}
                text={line.text}
                top={rowTop + line.top}
                height={line.height}
                bandLineHeight={bandLineHeight}
                textStyle={[isRowTitle ? styles.title : styles.sub, styles.lineIndent]}
                maxFontScale={
                  isRowTitle ? sizes.fontScaleCeiling.title : sizes.fontScaleCeiling.body
                }
                geometry={geometry}
                band={BAND}
              />
            )
          })
        : null}
    </>
  )
}
