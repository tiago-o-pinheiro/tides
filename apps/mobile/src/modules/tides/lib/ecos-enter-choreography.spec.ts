import { describe, expect, it, vi } from 'vitest'

vi.mock('react-native-reanimated', () => {
  class Builder {
    initialValues: Record<string, unknown> = {}
    durationMs = 0
    delayMs = 0
    static duration(value: number) {
      return new this().duration(value)
    }
    duration(value: number) {
      this.durationMs = value
      return this
    }
    delay(value: number) {
      this.delayMs = value
      return this
    }
    easing() {
      return this
    }
    withInitialValues(value: Record<string, unknown>) {
      this.initialValues = value
      return this
    }
  }
  class FadeIn extends Builder {}
  class FadeInDown extends Builder {
    build = () => () => ({
      animations: { opacity: 1, transform: [{ translateY: 0 }] },
      initialValues: { opacity: 0, transform: [{ translateY: 25 }], ...this.initialValues },
    })
  }
  return { FadeIn, FadeInDown, Easing: { bezier: () => () => 0 } }
})

import { FadeIn } from 'react-native-reanimated'
import { duration, revealTranslateY } from '@tides/styleguide'
import { ecosEnterChoreography } from './ecos-enter-choreography'

type Built = {
  animations: { transform: { translateY: number }[] }
  initialValues: { transform: { translateY: number }[] }
}

describe('[ecosEnterChoreography]', () => {
  it('Given motion, should delay slots 0-5 by 120/180/240/300/360/360', () => {
    const { sectionEntering } = ecosEnterChoreography({ reduceMotion: false })
    const delays = [0, 1, 2, 3, 4, 5].map((slot) => (sectionEntering(slot) as unknown as { delayMs: number }).delayMs)
    expect(delays).toEqual([120, 180, 240, 300, 360, 360])
  })

  it('Given motion, should travel from the reveal offset to 0', () => {
    const { sectionEntering, titleEntering } = ecosEnterChoreography({ reduceMotion: false })
    for (const entering of [sectionEntering(0), titleEntering]) {
      const built = (entering as unknown as { build: () => () => Built }).build()()
      expect(built.initialValues.transform).toEqual([{ translateY: revealTranslateY }])
      expect(built.animations.transform).toEqual([{ translateY: 0 }])
    }
  })

  it('Given reduce motion, should be plain fades with no delay and no transform', () => {
    const { sectionEntering, titleEntering } = ecosEnterChoreography({ reduceMotion: true })
    for (const entering of [sectionEntering(4), titleEntering]) {
      expect(entering).toBeInstanceOf(FadeIn)
      expect(entering).toMatchObject({ durationMs: duration.normal, delayMs: 0, initialValues: {} })
    }
  })
})
