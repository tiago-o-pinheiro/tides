import { describe, expect, it, vi } from 'vitest'
import { voiceMotion } from '@tides/styleguide'

vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => () => 0 },
  useAnimatedStyle: (build: () => unknown) => build(),
}))

import { useOrbHalo } from './use-orb-halo'
import { useOrbSwell } from './use-orb-swell'

const at = (value: number) => ({ value }) as never

describe('[useOrbSwell]', () => {
  it('Given no voice, should draw the body at its natural size', () => {
    expect(useOrbSwell(at(0), false)).toEqual({ transform: [{ scale: 1 }] })
  })

  it('Given the full voice, should swell the whole body by the body swell', () => {
    expect(useOrbSwell(at(1), false)).toEqual({ transform: [{ scale: 1 + voiceMotion.bodySwell }] })
  })

  it('Given Reduce Motion and a full voice, should never change size', () => {
    expect(useOrbSwell(at(1), true)).toEqual({ transform: [{ scale: 1 }] })
  })
})

describe('[useOrbHalo]', () => {
  it('Given no voice, should rest at the minimum opacity and natural size', () => {
    expect(useOrbHalo(at(0), false)).toEqual({ opacity: voiceMotion.haloMin, transform: [{ scale: 1 }] })
  })

  it('Given the full voice, should reach full opacity and swell by the halo swell', () => {
    expect(useOrbHalo(at(1), false)).toEqual({ opacity: 1, transform: [{ scale: 1 + voiceMotion.haloSwell }] })
  })

  it('Given Reduce Motion and a full voice, should brighten without changing size', () => {
    expect(useOrbHalo(at(1), true)).toEqual({ opacity: 1, transform: [{ scale: 1 }] })
  })
})
