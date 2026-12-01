import { describe, expect, it, vi } from 'vitest'
import { createElement, useRef } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { opacity } from '@tides/styleguide'

vi.mock('react-native', () => {
  const mockPrimitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    View: mockPrimitive('View'),
    Text: mockPrimitive('Text'),
    Pressable: mockPrimitive('Pressable'),
    Platform: { OS: 'ios' },
    useWindowDimensions: () => ({ fontScale: 1 }),
    StyleSheet: { create: (styles: unknown) => styles },
  }
})

type Driven = { value: number }

vi.mock('react-native-reanimated', () => {
  const mockPrimitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    default: { View: mockPrimitive('AnimatedView'), Text: mockPrimitive('AnimatedText') },
    useAnimatedStyle: (fn: () => unknown) => fn(),
    useSharedValue: (initial: number) => {
      const ref = useRef<Driven | null>(null)
      if (!ref.current) ref.current = { value: initial }
      return ref.current
    },
    withTiming: (toValue: number) => toValue,
    interpolateColor: (_value: number, _input: number[], output: string[]) => output[0],
    Easing: { bezier: () => (t: number) => t },
  }
})

vi.mock('expo-haptics', () => ({
  impactAsync: () => Promise.resolve(),
  ImpactFeedbackStyle: { Light: 'light' },
}))

vi.mock('@tides/ui', () => ({
  Stepper: (props: Record<string, unknown>) => createElement('Stepper', props),
  QuietAction: (props: Record<string, unknown>) => createElement('QuietAction', props),
}))

vi.mock('../../../../../common/hooks/use-reduce-motion', () => ({
  useReduceMotion: () => false,
}))

import { ThemeProvider } from '@tides/ui/theme'
import { TimeStepper } from './time-stepper'

type TimeStepperElementProps = Parameters<typeof TimeStepper>[0]

const render = (props: Partial<TimeStepperElementProps> = {}) => {
  let tree: TestRenderer.ReactTestRenderer
  act(() => {
    tree = TestRenderer.create(
      createElement(TimeStepper, {
        hour: null,
        minute: null,
        onChangeHour: vi.fn(),
        onChangeMinute: vi.fn(),
        onClear: vi.fn(),
        hourLabel: 'Hour',
        minuteLabel: 'Minute',
        clearLabel: 'Clear',
        ...props,
      }),
    )
  })
  return tree!
}

const units = (tree: TestRenderer.ReactTestRenderer) =>
  tree.root.findAllByType('Stepper' as never)

const settleThenRead = (
  tree: TestRenderer.ReactTestRenderer,
  next: () => ReturnType<typeof createElement>,
) => {
  act(() => {
    tree.update(next())
  })
  act(() => {
    tree.update(next())
  })
}

const wrapOpacity = (tree: TestRenderer.ReactTestRenderer) => {
  const wrap = tree.root.findByType('AnimatedView' as never)
  const flattened = Object.assign(
    {},
    ...(wrap.props.style as ReadonlyArray<Record<string, unknown>>),
  ) as { opacity?: number }
  return flattened.opacity
}

describe('[TimeStepper]', () => {
  it('Given an unset time, should offer the placeholder hour and minute rather than midnight', () => {
    const [hourUnit, minuteUnit] = units(render())
    expect(hourUnit!.props.value).toBe(9)
    expect(minuteUnit!.props.value).toBe(30)
  })

  it('Given an unset time, should render the units at the unset opacity', () => {
    expect(wrapOpacity(render())).toBe(opacity.unset)
  })

  it('Given a set time, should render both units at full presence', () => {
    expect(wrapOpacity(render({ hour: 6, minute: 5 }))).toBe(opacity.set)
  })

  it('Given either register, should leave the unit opacity to the wrapper alone so the two can never compound', () => {
    for (const unit of units(render())) expect(unit.props.dimmed).toBeUndefined()
    for (const unit of units(render({ hour: 6, minute: 5 })))
      expect(unit.props.dimmed).toBeUndefined()
  })

  it('Given the hour is stepped while the minute is unset, should back-fill the minute so the time is complete', () => {
    const onChangeHour = vi.fn()
    const onChangeMinute = vi.fn()
    const tree = render({ onChangeHour, onChangeMinute })

    act(() => {
      ;(units(tree)[0]!.props.onChange as (next: number) => void)(7)
    })

    expect(onChangeHour).toHaveBeenCalledWith(7)
    expect(onChangeMinute).toHaveBeenCalledWith(30)
  })

  it('Given the minute is stepped while the hour is unset, should back-fill the hour', () => {
    const onChangeHour = vi.fn()
    const onChangeMinute = vi.fn()
    const tree = render({ onChangeHour, onChangeMinute })

    act(() => {
      ;(units(tree)[1]!.props.onChange as (next: number) => void)(15)
    })

    expect(onChangeMinute).toHaveBeenCalledWith(15)
    expect(onChangeHour).toHaveBeenCalledWith(9)
  })

  it('Given both units already set, should not re-seed the other one', () => {
    const onChangeHour = vi.fn()
    const onChangeMinute = vi.fn()
    const tree = render({ hour: 6, minute: 45, onChangeHour, onChangeMinute })

    act(() => {
      ;(units(tree)[0]!.props.onChange as (next: number) => void)(7)
    })

    expect(onChangeHour).toHaveBeenCalledWith(7)
    expect(onChangeMinute).not.toHaveBeenCalled()
  })

  it('Given a set time that is then cleared, should ease the whole cluster back to the unset register', () => {
    const tree = render({ hour: 6, minute: 5 })
    expect(wrapOpacity(tree)).toBe(opacity.set)
    const cleared = () =>
      createElement(TimeStepper, {
        hour: null,
        minute: null,
        onChangeHour: vi.fn(),
        onChangeMinute: vi.fn(),
        onClear: vi.fn(),
        hourLabel: 'Hour',
        minuteLabel: 'Minute',
        clearLabel: 'Clear',
      })
    settleThenRead(tree, cleared)
    expect(wrapOpacity(tree)).toBe(opacity.unset)
  })

  it('Given the clear action, should hand back a quiet tertiary action carrying the given label', () => {
    const onClear = vi.fn()
    const tree = render({ onClear })
    const clear = tree.root.findByType('QuietAction' as never)
    expect(clear.props.tone).toBe('tertiary')
    expect(clear.props.label).toBe('Clear')
    act(() => {
      ;(clear.props.onPress as () => void)()
    })
    expect(onClear).toHaveBeenCalledTimes(1)
  })

  it('Given the units, should name each one for the screen reader and bound it to its own ring', () => {
    const [hourUnit, minuteUnit] = units(render())
    expect(hourUnit!.props.accessibilityLabel).toBe('Hour')
    expect(hourUnit!.props.min).toBe(0)
    expect(hourUnit!.props.max).toBe(23)
    expect(minuteUnit!.props.accessibilityLabel).toBe('Minute')
    expect(minuteUnit!.props.min).toBe(0)
    expect(minuteUnit!.props.max).toBe(59)
  })

  describe('Light unset register', () => {
    const renderLight = (props: Partial<TimeStepperElementProps> = {}) => {
      let tree: TestRenderer.ReactTestRenderer
      act(() => {
        tree = TestRenderer.create(
          createElement(ThemeProvider, {
            scheme: 'light',
            children: createElement(TimeStepper, {
              hour: null,
              minute: null,
              onChangeHour: vi.fn(),
              onChangeMinute: vi.fn(),
              onClear: vi.fn(),
              hourLabel: 'Hour',
              minuteLabel: 'Minute',
              clearLabel: 'Clear',
              ...props,
            }),
          }),
        )
      })
      return tree!
    }
    const clearSlot = (tree: TestRenderer.ReactTestRenderer) =>
      tree.root
        .findAllByType('View' as never)
        .find((view) => view.props.accessibilityElementsHidden !== undefined)!

    it('Given Light and an unset time, should keep the arrows at full presence and mark the units unset', () => {
      const tree = renderLight()
      expect(wrapOpacity(tree)).toBe(opacity.set)
      for (const unit of units(tree)) expect(unit.props.unset).toBe(true)
    })

    it('Given Light and an unset time, should hide Clear in place, disabled and silent', () => {
      const tree = renderLight()
      const slot = clearSlot(tree)
      const slotStyle = Object.assign({}, ...(slot.props.style as ReadonlyArray<Record<string, unknown> | null>).filter(Boolean))
      expect(slotStyle.opacity).toBe(opacity.hidden)
      expect(slot.props.accessibilityElementsHidden).toBe(true)
      expect(slot.props.pointerEvents).toBe('none')
      expect(tree.root.findByType('QuietAction' as never).props.disabled).toBe(true)
    })

    it('Given Light and a set time, should offer Clear and drop the unset mark', () => {
      const tree = renderLight({ hour: 6, minute: 5 })
      for (const unit of units(tree)) expect(unit.props.unset).toBe(false)
      expect(tree.root.findByType('QuietAction' as never).props.disabled).toBe(false)
    })
  })
})
