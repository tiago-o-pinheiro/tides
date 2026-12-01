import { describe, expect, it, vi } from 'vitest'

vi.mock('react-native-reanimated', () => {
  type Recorded = {
    duration: number
    delay: number | null
    easing: unknown
    initialValues: unknown
  }
  const builder = (initialDuration: number) => {
    const record: Recorded = {
      duration: initialDuration,
      delay: null,
      easing: null,
      initialValues: null,
    }
    const self = {
      record,
      duration: (value: number) => {
        record.duration = value
        return self
      },
      delay: (value: number) => {
        record.delay = value
        return self
      },
      easing: (value: unknown) => {
        record.easing = value
        return self
      },
      withInitialValues: (value: unknown) => {
        record.initialValues = value
        return self
      },
    }
    return self
  }
  return {
    Easing: { bezier: (...points: number[]) => `bezier(${points.join(',')})` },
    FadeIn: { duration: (value: number) => builder(value) },
    FadeInDown: { duration: (value: number) => builder(value) },
  }
})

import { delay, duration, revealTranslateY, stagger } from '@tides/styleguide'
import { noticeEnterChoreography } from './notice-enter-choreography'

type Recorded = {
  duration: number
  delay: number | null
  easing: unknown
  initialValues: unknown
}

const recordOf = (entering: unknown): Recorded => (entering as { record: Recorded }).record

const rise = { opacity: 0, transform: [{ translateY: revealTranslateY }] }

const runFor = (topSlotPresent = false, planetRowCount = 0, findingPresent = false) =>
  noticeEnterChoreography({ reduceMotion: false, topSlotPresent, findingPresent, planetRowCount })

describe('[noticeEnterChoreography] entrance order', () => {
  it('Given a present top slot, should open the page with it at the base beat', () => {
    const c = runFor(true)
    expect(recordOf(c.topSlotEntering).delay).toBe(delay.beat)
    expect(recordOf(c.countEntering).delay).toBe(delay.beat + stagger.list)
  })

  it('Given a present top slot and planet rows, should enter the slot, then the rubric, then the cards, then the count', () => {
    const c = runFor(true, 3)
    expect(recordOf(c.topSlotEntering).delay).toBe(delay.beat)
    expect(recordOf(c.rubricEntering).delay).toBe(delay.beat + stagger.list)
    expect(recordOf(c.planetRowEntering(0)).delay).toBe(delay.beat + 2 * stagger.list)
    expect(recordOf(c.planetRowEntering(2)).delay).toBe(delay.beat + 4 * stagger.list)
    expect(recordOf(c.countEntering).delay).toBe(delay.beat + 5 * stagger.list)
  })

  it('Given no top slot and planet rows, should start the rubric at the base beat', () => {
    const c = runFor(false, 2)
    expect(recordOf(c.rubricEntering).delay).toBe(delay.beat)
    expect(recordOf(c.planetRowEntering(0)).delay).toBe(delay.beat + stagger.list)
    expect(recordOf(c.countEntering).delay).toBe(delay.beat + 3 * stagger.list)
  })

  it('Given no contact cards, should not spend a beat on the rubric', () => {
    const c = runFor(false, 0)
    expect(recordOf(c.countEntering).delay).toBe(delay.beat)
    expect(recordOf(c.rubricEntering).delay).toBe(delay.beat)
  })

  it('Given seven contact cards and a finding, should cap every late entrance at the approved 720ms ceiling', () => {
    const c = runFor(true, 7, true)
    const maximumDelay = delay.beat + 10 * stagger.list
    const lateEntrances = [
      ...Array.from({ length: 7 }, (_, index) => c.planetRowEntering(index)),
      c.countEntering,
    ]

    expect(lateEntrances.map((entering) => recordOf(entering).delay)).toEqual([
      ...[4, 5, 6, 7, 8, 9].map((position) => delay.beat + position * stagger.list),
      maximumDelay,
      maximumDelay,
    ])
  })

  it('Given a finding, should seat its rubric and its plate between the slot and the planets', () => {
    const c = runFor(true, 2, true)
    expect(recordOf(c.topSlotEntering).delay).toBe(delay.beat)
    expect(recordOf(c.findingRubricEntering).delay).toBe(delay.beat + stagger.list)
    expect(recordOf(c.findingEntering).delay).toBe(delay.beat + 2 * stagger.list)
    expect(recordOf(c.rubricEntering).delay).toBe(delay.beat + 3 * stagger.list)
    expect(recordOf(c.planetRowEntering(0)).delay).toBe(delay.beat + 4 * stagger.list)
    expect(recordOf(c.countEntering).delay).toBe(delay.beat + 6 * stagger.list)
  })

  it('Given no finding, should not spend a beat on either of its slots', () => {
    const c = runFor(false, 1)
    expect(recordOf(c.findingRubricEntering).delay).toBe(delay.beat)
    expect(recordOf(c.findingEntering).delay).toBe(delay.beat)
    expect(recordOf(c.countEntering).delay).toBe(delay.beat + 2 * stagger.list)
  })
})

describe('[noticeEnterChoreography] reduced motion', () => {
  it('should collapse every entrance to a plain fade with no stagger and no rise', () => {
    const c = noticeEnterChoreography({
      reduceMotion: true,
      topSlotPresent: true,
      findingPresent: true,
      planetRowCount: 2,
    })
    for (const entering of [
      c.titleEntering,
      c.topSlotEntering,
      c.findingRubricEntering,
      c.findingEntering,
      c.rubricEntering,
      c.planetRowEntering(0),
      c.countEntering,
    ]) {
      const record = recordOf(entering)
      expect(record.duration).toBe(duration.normal)
      expect(record.delay).toBeNull()
      expect(record.initialValues).toBeNull()
    }
  })
})

describe('[noticeEnterChoreography] motion values', () => {
  it('every staggered entrance should rise 6pt and use the gentle duration', () => {
    const c = runFor(true)
    for (const entering of [c.topSlotEntering, c.countEntering]) {
      const record = recordOf(entering)
      expect(record.duration).toBe(duration.gentle)
      expect(record.initialValues).toEqual(rise)
    }
  })
})
