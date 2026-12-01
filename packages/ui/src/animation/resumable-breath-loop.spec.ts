import { describe, expect, it, vi } from 'vitest'
import { resumableBreathLoop } from './resumable-breath-loop'

vi.mock('react-native-reanimated', () => ({
  withTiming: (toValue: unknown, config: unknown) => ({ __kind: 'timing', toValue, config }),
  withSequence: (...animations: unknown[]) => ({ __kind: 'sequence', animations }),
  withRepeat: (animation: unknown, reps: unknown, reverse: unknown) => ({
    __kind: 'repeat',
    animation,
    reps,
    reverse,
  }),
}))

const linear = (t: number) => t

describe('[resumableBreathLoop]', () => {
  it('Given a cold start at the true "from" endpoint, should run the first leg at full duration', () => {
    const result = resumableBreathLoop({
      currentValue: 0,
      from: 0,
      to: 1,
      duration: 4500,
      easing: linear,
    }) as unknown as { animations: [{ config: { duration: number } }, unknown] }

    expect(result.animations[0].config.duration).toBe(4500)
  })

  it('Given a resume halfway to the target, should scale the first leg to the remaining distance', () => {
    const result = resumableBreathLoop({
      currentValue: 0.5,
      from: 0,
      to: 1,
      duration: 4500,
      easing: linear,
    }) as unknown as { animations: [{ config: { duration: number } }, unknown] }

    expect(result.animations[0].config.duration).toBe(2250)
  })

  it('Given a resume already at the target, should collapse the first leg to zero duration', () => {
    const result = resumableBreathLoop({
      currentValue: 1,
      from: 0,
      to: 1,
      duration: 4500,
      easing: linear,
    }) as unknown as { animations: [{ config: { duration: number } }, unknown] }

    expect(result.animations[0].config.duration).toBe(0)
  })

  it('Given the resumed loop, should build the tail as a non-reversing repeat between the true endpoints', () => {
    const result = resumableBreathLoop({
      currentValue: 0.3,
      from: 0,
      to: 1,
      duration: 4500,
      easing: linear,
    }) as unknown as {
      animations: [
        unknown,
        {
          __kind: string
          reverse: boolean
          animation: { animations: [{ toValue: number }, { toValue: number }] }
        },
      ]
    }

    const tailRepeat = result.animations[1]
    expect(tailRepeat.__kind).toBe('repeat')
    expect(tailRepeat.reverse).toBe(false)
    expect(tailRepeat.animation.animations[0].toValue).toBe(0)
    expect(tailRepeat.animation.animations[1].toValue).toBe(1)
  })

  it('Given a "from" endpoint above "to" (a falling loop), should still scale by remaining distance', () => {
    const result = resumableBreathLoop({
      currentValue: 0.8,
      from: 1,
      to: 0.62,
      duration: 4500,
      easing: linear,
    }) as unknown as { animations: [{ config: { duration: number } }, unknown] }

    expect(result.animations[0].config.duration).toBe(Math.round(4500 * (0.18 / 0.38)))
  })
})
