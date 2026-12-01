import { type RefObject } from 'react'
import { Platform, Text, useWindowDimensions, View } from 'react-native'
import { type MoonPhase as TonightMoon } from '@tides/astro'
import { renderedLineHeight, sizes, typography } from '@tides/styleguide'
import { useTheme } from '@tides/ui/theme'
import { MoonPhase } from '../../../../../common/components/moon-phase'
import { useCappedLineHeight } from '../../../../../common/hooks/use-capped-line-height'
import { type AnswerHandlers } from '../../lib/answer-handlers'
import { type FootRow } from '../../lib/foot-row'
import { AckRow } from './ack-row'
import { AnswerRow } from './answer-row'
import { type AnswerLook } from './answer-row/answer-choice'
import { stylesFor, type FootAlign } from './styles'

const EVIDENCE_SCALE_CEILING = sizes.button.labelFontScaleCeiling

type ImpressionFootProps = {
  evidence: string
  moon: TonightMoon | null
  row: FootRow
  align?: FootAlign
  look?: AnswerLook
  handlers: AnswerHandlers
  undoAreaRef: RefObject<View | null>
}

export const ImpressionFoot = ({
  evidence,
  moon,
  row,
  handlers,
  undoAreaRef,
  align = 'center',
  look = 'links',
}: ImpressionFootProps) => {
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  const isStart = align === 'start'
  const { fontScale } = useWindowDimensions()
  const evidenceLineHeight = useCappedLineHeight(typography.label.lineHeight, EVIDENCE_SCALE_CEILING)
  const glyphOffset =
    (renderedLineHeight(typography.label.lineHeight, Platform.OS, fontScale, EVIDENCE_SCALE_CEILING) -
      sizes.glyph.moonInline) /
    2

  return (
    <View style={[styles.foot, isStart ? styles.footStart : undefined]}>
      {evidence.length === 0 ? null : (
        <View style={[styles.evidenceRow, isStart ? styles.evidenceRowStart : undefined]}>
          {moon === null ? null : (
            <View
              style={[styles.evidenceGlyph, { marginTop: glyphOffset }]}
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants"
            >
              <MoonPhase
                size={sizes.glyph.moonInline}
                phase={moon.phase}
                illumination={moon.illumination}
                waxing={moon.waxing}
              />
            </View>
          )}
          <Text
            style={[
              styles.evidence,
              isStart ? styles.evidenceStart : undefined,
              { lineHeight: evidenceLineHeight },
            ]}
            maxFontSizeMultiplier={EVIDENCE_SCALE_CEILING}
          >
            {evidence}
          </Text>
        </View>
      )}

      <View style={[styles.slot, isStart ? styles.slotStart : undefined]}>
        {row === 'choices' ? <AnswerRow key="choices" handlers={handlers} given={null} align={align} look={look} /> : null}
        {row === 'answered-confirmed' || row === 'answered-rejected' ? (
          <AnswerRow
            key="answered"
            handlers={handlers}
            given={row === 'answered-confirmed' ? 'confirmed' : 'rejected'}
            align={align}
            look={look}
          />
        ) : null}
        {row === 'ack-confirmed' || row === 'ack-rejected' ? (
          <AckRow
            key="ack"
            ack={row === 'ack-confirmed' ? 'confirmed' : 'rejected'}
            onUndo={handlers.undo}
            undoAreaRef={undoAreaRef}
          />
        ) : null}
      </View>
    </View>
  )
}
