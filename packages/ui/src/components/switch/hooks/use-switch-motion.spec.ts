import { describe, expect, it, vi } from 'vitest'
import { createElement, useRef } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { colors, palettes } from '@tides/styleguide'
import { alpha } from '@tides/utils'

vi.mock('react-native-reanimated', () => {
  type Driven = { value: number }
  return {
    Easing: { bezier: () => (t: number) => t },
    useAnimatedStyle: (fn: () => unknown) => fn(),
    useSharedValue: (initial: number) => {
      const ref = useRef<Driven | null>(null)
      if (!ref.current) ref.current = { value: initial }
      return ref.current
    },
    withTiming: (toValue: number) => toValue,
    interpolateColor: (value: number, _input: number[], output: string[]) =>
      value >= 1 ? output[1] : output[0],
  }
})

import { ThemeProvider } from '../../../theme'
import { useSwitchMotion } from './use-switch-motion'

type Args = Parameters<typeof useSwitchMotion>[0]

const renderMotion = (args: Args) => {
  let captured: ReturnType<typeof useSwitchMotion> | undefined
  const Probe = () => {
    captured = useSwitchMotion(args)
    return null
  }
  act(() => {
    TestRenderer.create(createElement(Probe))
  })
  return captured!
}

describe('[useSwitchMotion] channel colour', () => {
  it('Given off and enabled, should rest on the hairline channel', () => {
    const { channelStyle } = renderMotion({
      on: false,
      disabled: false,
      blocked: false,
      saving: false,
      travel: 20,
    })
    expect((channelStyle as { backgroundColor: string }).backgroundColor).toBe(
      colors.material.hairlineCream,
    )
  })

  it('Given on and enabled, should rest on the sage ceiling (0.34)', () => {
    const { channelStyle } = renderMotion({
      on: true,
      disabled: false,
      blocked: false,
      saving: false,
      travel: 20,
    })
    expect((channelStyle as { backgroundColor: string }).backgroundColor).toBe(colors.sage.emph)
  })

  it('Given saving, should override to the in-flight sage regardless of on/off', () => {
    const { channelStyle } = renderMotion({
      on: true,
      disabled: false,
      blocked: false,
      saving: true,
      travel: 20,
    })
    expect((channelStyle as { backgroundColor: string }).backgroundColor).toBe(
      alpha(colors.sage.hue, 0.62),
    )
  })

  it('Given disabled and on, should recede to the soft sage — never the sustained ceiling', () => {
    const { channelStyle } = renderMotion({
      on: true,
      disabled: true,
      blocked: false,
      saving: false,
      travel: 20,
    })
    expect((channelStyle as { backgroundColor: string }).backgroundColor).toBe(colors.sage.soft)
  })
})

describe('[useSwitchMotion] knob', () => {
  it('Given off, should sit at the lane origin', () => {
    const { knobPositionStyle } = renderMotion({
      on: false,
      disabled: false,
      blocked: false,
      saving: false,
      travel: 20,
    })
    const style = knobPositionStyle as { transform: { translateX: number }[] }
    expect(style.transform[0]?.translateX).toBe(0)
  })

  it('Given on, should travel the full distance — no inset term', () => {
    const { knobPositionStyle } = renderMotion({
      on: true,
      disabled: false,
      blocked: false,
      saving: false,
      travel: 20,
    })
    const style = knobPositionStyle as { transform: { translateX: number }[] }
    expect(style.transform[0]?.translateX).toBe(20)
  })

  it('Given on, should be the single 0.85 sage knob — anchor is the default now', () => {
    const { knobColorStyle } = renderMotion({
      on: true,
      disabled: false,
      blocked: false,
      saving: false,
      travel: 20,
    })
    expect((knobColorStyle as { backgroundColor: string }).backgroundColor).toBe(colors.sage.ink)
  })

  it('Given disabled, should recede to a fixed tone regardless of on/off (the on-state knob position still moves — permission split)', () => {
    const { knobColorStyle } = renderMotion({
      on: false,
      disabled: true,
      blocked: false,
      saving: false,
      travel: 20,
    })
    expect((knobColorStyle as { backgroundColor: string }).backgroundColor).toBe(
      colors.ink.faint,
    )
  })
})

describe('[useSwitchMotion] permission split — blocked caps the channel, never the knob', () => {
  it('Given on and blocked, should hold the knob at the travelled (on) position', () => {
    const { knobPositionStyle } = renderMotion({
      on: true,
      blocked: true,
      disabled: false,
      saving: false,
      travel: 20,
    })
    const style = knobPositionStyle as { transform: { translateX: number }[] }
    expect(style.transform[0]?.translateX).toBe(20)
  })

  it('Given on and blocked, should hold the knob at its sage on colour', () => {
    const { knobColorStyle } = renderMotion({
      on: true,
      blocked: true,
      disabled: false,
      saving: false,
      travel: 20,
    })
    expect((knobColorStyle as { backgroundColor: string }).backgroundColor).toBe(colors.sage.ink)
  })

  it('Given on and blocked, should rest the channel as if off — the pipe, not the wish', () => {
    const { channelStyle } = renderMotion({
      on: true,
      blocked: true,
      disabled: false,
      saving: false,
      travel: 20,
    })
    expect((channelStyle as { backgroundColor: string }).backgroundColor).toBe(
      colors.material.hairlineCream,
    )
  })
})

describe('[useSwitchMotion] Light ring and disc', () => {
  const renderLightMotion = (args: Args) => {
    let captured: ReturnType<typeof useSwitchMotion> | undefined
    const Probe = () => {
      captured = useSwitchMotion(args)
      return null
    }
    act(() => {
      TestRenderer.create(createElement(ThemeProvider, { scheme: 'light', children: createElement(Probe) }))
    })
    return captured!
  }
  const light = palettes.light
  type KnobInk = { backgroundColor: string; borderColor: string; borderWidth: number }

  it('Given off, should draw a ring: canvas fill inside a 0.70 ink border', () => {
    const { knobColorStyle } = renderLightMotion({ on: false, disabled: false, blocked: false, saving: false, travel: 20 })
    expect(knobColorStyle as KnobInk).toEqual({
      backgroundColor: light.background.base,
      borderColor: alpha(light.text.primary, 0.7),
      borderWidth: 1.5,
    })
  })

  it('Given on, should fill the ring into a sage disc over a sage-ink channel', () => {
    const { knobColorStyle, channelStyle } = renderLightMotion({ on: true, disabled: false, blocked: false, saving: false, travel: 20 })
    expect(knobColorStyle as KnobInk).toEqual({
      backgroundColor: light.sage.ink,
      borderColor: light.sage.ink,
      borderWidth: 1.5,
    })
    expect((channelStyle as { backgroundColor: string }).backgroundColor).toBe(alpha(light.sage.ink, 0.34))
  })

  it('Given disabled and off, should keep the ring shape at the receded 0.36 ink', () => {
    const { knobColorStyle } = renderLightMotion({ on: false, disabled: true, blocked: false, saving: false, travel: 20 })
    expect(knobColorStyle as KnobInk).toEqual({
      backgroundColor: light.background.base,
      borderColor: 'rgba(51,44,36,0.36)',
      borderWidth: 1.5,
    })
  })

  it('Given disabled and on, should keep the disc shape in the opaque receded sage', () => {
    const { knobColorStyle } = renderLightMotion({ on: true, disabled: true, blocked: false, saving: false, travel: 20 })
    expect(knobColorStyle as KnobInk).toEqual({
      backgroundColor: '#AFB9B2',
      borderColor: '#AFB9B2',
      borderWidth: 1.5,
    })
  })

  it('Given Dark and disabled, should keep the single receded tone for both values', () => {
    const off = renderMotion({ on: false, disabled: true, blocked: false, saving: false, travel: 20 })
    const on = renderMotion({ on: true, disabled: true, blocked: false, saving: false, travel: 20 })
    const receded = { backgroundColor: colors.ink.faint, borderColor: colors.ink.faint, borderWidth: 0 }
    expect(off.knobColorStyle).toEqual(receded)
    expect(on.knobColorStyle).toEqual(receded)
  })

  it('Given Dark, should carry no ring', () => {
    const { knobColorStyle } = renderMotion({ on: false, disabled: false, blocked: false, saving: false, travel: 20 })
    expect((knobColorStyle as KnobInk).borderWidth).toBe(0)
  })
})
