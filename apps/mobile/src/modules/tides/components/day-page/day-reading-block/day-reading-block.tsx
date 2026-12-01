import { View, type StyleProp, type ViewStyle } from 'react-native'
import { SectionHeader } from '@tides/ui'
import { type ReadingWaitStage } from '../../../../../common/lib/reading-wait-stage'
import { useTranslate } from '../../../../language'
import { SupportOffer } from '../../support-offer'
import { type DayReadingState } from '../lib/day-reading-state'
import { ReadingSlip } from '../reading-slip'

type DayReadingBlockProps = {
  reading: DayReadingState
  style: StyleProp<ViewStyle>
  canReply: boolean
  turns: number
  support: boolean
  waitStage: ReadingWaitStage
  onReply?: (() => void) | undefined
  onOpenDay?: ((entryId: string) => void) | undefined
  onOpenSupport?: (() => void) | undefined
}

export const DayReadingBlock = ({
  reading,
  style,
  canReply,
  turns,
  support,
  waitStage,
  onReply,
  onOpenDay,
  onOpenSupport,
}: DayReadingBlockProps) => {
  const t = useTranslate()
  if (reading.kind === 'off' || reading.kind === 'none') return null

  return (
    <>
      <View style={style}>
        {reading.kind === 'reading' || reading.kind === 'waiting' ? <SectionHeader title={t('day.reading.title')} /> : null}
        <ReadingSlip
          state={reading}
          canReply={canReply}
          turns={turns}
          support={support}
          waitStage={waitStage}
          onReply={onReply}
          onOpenDay={onOpenDay}
        />
      </View>
      {reading.kind === 'support' && onOpenSupport ? (
        <SupportOffer
          align="start"
          label={t('today.support.offer')}
          accessibilityLabel={t('today.support.offer-a11y')}
          onPress={onOpenSupport}
        />
      ) : null}
    </>
  )
}
