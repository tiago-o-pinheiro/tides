import { describe, expect, it, vi } from 'vitest'

vi.mock('react-native-reanimated', () => {
  class Builder {
    initialValues: Record<string, unknown> = {}
    durationMs = 0
    delayMs = 0
    ease: unknown = null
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
    easing(value: unknown) {
      this.ease = value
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

import { FadeIn, FadeInDown } from 'react-native-reanimated'
import { duration, easing, revealTranslateY } from '@tides/styleguide'
import { riseEntering } from './rise-entering'

type Built = {
  animations: { opacity: number; transform: { translateY: number }[] }
  initialValues: { opacity: number; transform: { translateY: number }[] }
}

describe('[riseEntering]', () => {
  it('Given motion, should be a FadeInDown that travels from the reveal offset back to 0', () => {
    const entering = riseEntering({ ms: duration.gentle, delayMs: 120, ease: easing.gentle, reduceMotion: false })
    expect(entering).toBeInstanceOf(FadeInDown)
    const built = (entering as unknown as { build: () => () => Built }).build()()
    expect(built.initialValues).toEqual({ opacity: 0, transform: [{ translateY: revealTranslateY }] })
    expect(built.animations.transform).toEqual([{ translateY: 0 }])
  })

  it('Given motion, should carry the duration, delay and easing it was given', () => {
    const entering = riseEntering({ ms: duration.breeze, delayMs: 180, ease: easing.silk, reduceMotion: false })
    expect(entering).toMatchObject({ durationMs: duration.breeze, delayMs: 180, ease: easing.silk })
  })

  it('Given no delay, should default to 0', () => {
    const entering = riseEntering({ ms: duration.gentle, ease: easing.gentle, reduceMotion: false })
    expect(entering).toMatchObject({ delayMs: 0 })
  })

  it('Given reduce motion, should be a plain FadeIn with no delay and no translate', () => {
    const entering = riseEntering({ ms: duration.gentle, delayMs: 120, ease: easing.gentle, reduceMotion: true })
    expect(entering).toBeInstanceOf(FadeIn)
    expect(entering).not.toBeInstanceOf(FadeInDown)
    expect(entering).toMatchObject({ durationMs: duration.normal, delayMs: 0, initialValues: {} })
  })
})
