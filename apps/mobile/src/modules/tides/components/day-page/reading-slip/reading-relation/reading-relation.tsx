import { Fragment } from 'react'
import { Text, View } from 'react-native'
import { sizes, typography } from '@tides/styleguide'
import { Well } from '@tides/ui'
import { useTheme } from '@tides/ui/theme'
import { useCappedLineHeight } from '../../../../../../common/hooks/use-capped-line-height'
import { useTranslate } from '../../../../../language'
import type { RelationSlot } from '../lib/relation-slot'
import { RelationConnector } from './relation-connector'
import { stylesFor } from './styles'

const PROSE_CEILING = sizes.fontScaleCeiling.body

type ReadingRelationProps = {
  slot: RelationSlot
  lead?: string
  onOpenDay?: ((entryId: string) => void) | undefined
}

export const ReadingRelation = ({ slot, lead, onOpenDay }: ReadingRelationProps) => {
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  const t = useTranslate()
  const leadLineHeight = useCappedLineHeight(typography.voice.lineHeight, PROSE_CEILING)

  return (
    <View style={styles.relation}>
      {lead ? (
        <Text style={[styles.lead, { lineHeight: leadLineHeight }]} maxFontSizeMultiplier={PROSE_CEILING}>
          {lead}
        </Text>
      ) : null}
      {slot.wells.map((well, index) => (
        <Fragment key={index}>
          {index > 0 && slot.connector ? <RelationConnector kind={slot.connector} /> : null}
          <View
            accessible={onOpenDay === undefined}
            {...(onOpenDay ? {} : { accessibilityLabel: t('day.reading.echo.a11y', { date: well.date, quote: well.quote }) })}
          >
            <Well
              quote={well.quote}
              date={well.date}
              {...(onOpenDay
                ? {
                    onOpen: () => onOpenDay(well.entryId),
                    openLabel: t('day.reading.echo.open'),
                    openAccessibilityLabel: t('journey.day.open.a11y', { date: well.date }),
                  }
                : {})}
            />
          </View>
        </Fragment>
      ))}
    </View>
  )
}
