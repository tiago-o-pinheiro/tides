import { describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

vi.mock('react-native', () => {
  const primitive =
    (name: string) => (props: Record<string, unknown>) =>
      createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    View: primitive('View'),
    Text: primitive('Text'),
    StyleSheet: { create: <T,>(styles: T) => styles },
  }
})
vi.mock('react-native-reanimated', () => ({ default: {}, Easing: { bezier: () => (progress: number) => progress } }))
vi.mock('@tides/ui', () => ({
  Well: (props: Record<string, unknown>) => createElement('Well', props),
  ChromeGlyph: (props: Record<string, unknown>) => createElement('ChromeGlyph', props),
}))
vi.mock('@tides/ui/theme', async () => {
  const { palettes } = await vi.importActual<typeof import('@tides/styleguide')>('@tides/styleguide')
  return {
    useTheme: () => ({ colors: palettes.dark, scheme: 'dark' }),
    byScheme: <T,>(build: (colors: unknown) => T) => () => build(palettes.dark),
  }
})
vi.mock('../../../../../../common/hooks/use-capped-line-height', () => ({
  useCappedLineHeight: (lineHeight: number) => lineHeight,
}))
vi.mock('../../../../../language', () => ({
  useTranslate: () => (key: string, vars?: Record<string, string>) =>
    vars ? `${key}(${Object.values(vars).join('|')})` : key,
}))

import { ReadingRelation } from './reading-relation'
import { type RelationSlot } from '../lib/relation-slot'

const render = (slot: RelationSlot, lead?: string, onOpenDay?: (entryId: string) => void) => {
  let renderer!: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(createElement(ReadingRelation, { slot, ...(lead ? { lead } : {}), ...(onOpenDay ? { onOpenDay } : {}) }))
  })
  return renderer.root
}

const WELL = { quote: 'Antes callaba.', date: '1 OCT', entryId: 'old' }
const TODAY = { quote: 'Hoy hablé.', date: 'HOY', entryId: 'today' }

describe('[ReadingRelation]', () => {
  it('Given one well and no connector, should draw the lead then the well and nothing between', () => {
    const root = render({ wells: [WELL], connector: null }, 'Antes escribiste.')

    expect(root.findAllByType('Text' as never).map((node) => node.props.children)).toEqual(['Antes escribiste.'])
    expect(root.findAllByType('Well' as never).map((node) => node.props)).toEqual([{ quote: WELL.quote, date: WELL.date }])
    expect(root.findAllByType('ChromeGlyph' as never)).toHaveLength(0)
  })

  it('Given a hand-built two-well down slot, should put the arrow circle between the wells', () => {
    const root = render({ wells: [WELL, TODAY], connector: 'down' })
    const order = root
      .findAll((node) => ['Well', 'ChromeGlyph'].includes(String(node.type)))
      .map((node) => String(node.type))

    expect(order).toEqual(['Well', 'ChromeGlyph', 'Well'])
    expect(root.findByType('ChromeGlyph' as never).props.name).toBe('open')
  })

  it('Given a two-well join slot, should join them with a dot and no arrow', () => {
    const root = render({ wells: [WELL, TODAY], connector: 'join' })

    expect(root.findAllByType('Well' as never)).toHaveLength(2)
    expect(root.findAllByType('ChromeGlyph' as never)).toHaveLength(0)
  })

  it('Given a well, should read as one element with its date and quote', () => {
    const root = render({ wells: [WELL], connector: null })
    const reader = root.find((node) => node.props.accessible === true)

    expect(reader.props.accessibilityLabel).toBe('day.reading.echo.a11y(1 OCT|Antes callaba.)')
  })

  it('Given a way to open a day, should give the well an open action that opens that well\'s entry', () => {
    const onOpenDay = vi.fn()
    const root = render({ wells: [WELL], connector: null }, undefined, onOpenDay)
    const well = root.findByType('Well' as never)

    expect(well.props).toMatchObject({
      openLabel: 'day.reading.echo.open',
      openAccessibilityLabel: 'journey.day.open.a11y(1 OCT)',
    })
    act(() => (well.props.onOpen as () => void)())
    expect(onOpenDay).toHaveBeenCalledWith('old')
  })

  it('Given a way to open a day, should leave the action reachable by not wrapping the well into one element', () => {
    const root = render({ wells: [WELL], connector: null }, undefined, vi.fn())

    expect(root.findAll((node) => node.props.accessible === true)).toHaveLength(0)
  })

  it('Given no way to open a day, should draw no open action', () => {
    const well = render({ wells: [WELL], connector: null }).findByType('Well' as never)

    expect(well.props.onOpen).toBeUndefined()
  })
})
