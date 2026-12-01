import { delay, duration, easing, stagger } from '@tides/styleguide'
import { riseEntering } from '../../../common/lib/rise-entering'

type PlanetSlot = `planet-${number}`

type EchoesSlot =
  | 'findingRubric'
  | 'finding'
  | 'rubric'
  | PlanetSlot
  | 'topSlot'
  | 'count'

type NoticeEnterChoreographyArgs = {
  reduceMotion: boolean
  topSlotPresent: boolean
  findingPresent: boolean
  planetRowCount: number
}

const MAX_ENTRANCE_DELAY = delay.beat + 10 * stagger.list

/**
 * The stagger walks the page's own order: the weekly voice -> the finding's
 * rubric and its plate -> the planets' rubric and its cards -> the count.
 * A caption enters with its plate as one slot: 16 binds a sentence to its
 * plate, and staggering them apart would animate the binding away.
 */
export const noticeEnterChoreography = ({
  reduceMotion,
  topSlotPresent,
  findingPresent,
  planetRowCount,
}: NoticeEnterChoreographyArgs) => {
  const riseInAt = (at: number) =>
    riseEntering({ ms: duration.gentle, delayMs: at, ease: easing.gentle, reduceMotion })

  const planetSlots: readonly PlanetSlot[] = Array.from(
    { length: planetRowCount },
    (_, index): PlanetSlot => `planet-${index}`,
  )

  const sequence: readonly EchoesSlot[] = [
    ...(topSlotPresent ? (['topSlot'] as const) : []),
    ...(findingPresent ? (['findingRubric', 'finding'] as const) : []),
    ...(planetRowCount > 0 ? (['rubric'] as const) : []),
    ...planetSlots,
    'count',
  ]

  const enterAt = (slot: EchoesSlot): number => {
    const position = sequence.indexOf(slot)
    return position < 0
      ? delay.beat
      : Math.min(delay.beat + position * stagger.list, MAX_ENTRANCE_DELAY)
  }

  return {
    titleEntering: riseEntering({ ms: duration.breeze, ease: easing.silk, reduceMotion }),
    topSlotEntering: riseInAt(enterAt('topSlot')),
    findingRubricEntering: riseInAt(enterAt('findingRubric')),
    findingEntering: riseInAt(enterAt('finding')),
    rubricEntering: riseInAt(enterAt('rubric')),
    planetRowEntering: (index: number) => riseInAt(enterAt(`planet-${index}`)),
    countEntering: riseInAt(enterAt('count')),
  } as const
}
