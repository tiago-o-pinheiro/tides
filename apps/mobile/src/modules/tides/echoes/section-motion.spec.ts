import { describe, expect, it } from 'vitest'
import { sectionMotion } from './section-motion'

describe('[sectionMotion]', () => {
  it('Given undefined props, should omit the keys so Animated.View receives none', () => {
    expect(sectionMotion({})).toEqual({})
    expect(Object.keys(sectionMotion({ entering: undefined, layout: undefined }))).toEqual([])
  })

  it('Given defined props, should pass them through', () => {
    const entering = {} as never
    const layout = {} as never
    expect(sectionMotion({ entering, layout })).toEqual({ entering, layout })
  })
})
