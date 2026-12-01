
vi.mock('@tides/ui', () => ({
  ChromeGlyph: (props: Record<string, unknown>) => createElement('ChromeGlyph', props),
  RowChevron: () => createElement('RowChevron'),
  PlateGroup: (props: Record<string, unknown>) => createElement('PlateGroup', props, props.children as never),
  PlateRow: (props: Record<string, unknown>) => createElement('PlateRow', props, props.children as never),
  QuietAction: (props: Record<string, unknown>) => createElement('QuietAction', props),
  SectionHeader: (props: Record<string, unknown>) => createElement('SectionHeader', props, props.children as never),
}))
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { describe, expect, it, vi } from 'vitest'
import type { Models } from '@tides/models'

vi.mock('react-native', () => ({
  Text: 'Text',
  View: (props: { children?: unknown }) => createElement('View', {}, props.children as never),
  Platform: { OS: 'ios', select: (values: Record<string, unknown>) => values.ios },
  TurboModuleRegistry: { get: () => null, getEnforcing: () => ({}) },
  StyleSheet: { create: (styles: unknown) => styles },
}))

vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (value: number) => value },
}))

vi.mock('../../../../../common/widgets', () => ({
  AmbientSwitch: (props: Record<string, unknown>) => createElement('Switch', props),
}))

vi.mock('../settings-row', () => ({
  SettingsRow: (props: Record<string, unknown>) => createElement('SettingsRow', props),
}))

vi.mock('../detail-shell', () => ({
  DetailShell: (props: { children?: unknown }) =>
    createElement('DetailShell', {}, props.children as never),
  DetailTitle: (props: { children?: unknown }) =>
    createElement('DetailTitle', {}, props.children as never),
}))

import { AstrologyLayerDetail } from './astrology-layer-detail'
import type { SettingsDetailContext } from './settings-detail.types'

const completeUser = {
  astrologyEnabled: true,
  birthDate: '1990-01-01',
  birthTime: '1:05',
  birthPlace: 'Barcelona, Spain',
  birthPlaceLat: 41.38,
  birthPlaceLng: 2.17,
} as Models.User

const renderDetail = (user: Models.User | null) => {
  const onOpenDetail = vi.fn()
  const track = vi.fn()
  const handleAstrologyLayerChange = vi.fn(() => Promise.resolve())
  const ctx = {
    t: (id: string) => id,
    language: 'en',
    user,
    toggles: { handleAstrologyLayerChange },
    rowSaveState: { isSaving: () => false, track },
    onBack: vi.fn(),
    onOpenDetail,
  } as unknown as SettingsDetailContext

  let tree!: TestRenderer.ReactTestRenderer
  act(() => {
    tree = TestRenderer.create(createElement(AstrologyLayerDetail, { ctx }))
  })
  return { tree, onOpenDetail, track, handleAstrologyLayerChange }
}

const settingsRows = (tree: TestRenderer.ReactTestRenderer) =>
  tree.root.findAllByType('PlateRow' as never).filter((row) => !row.props.toggle).concat(tree.root.findAllByType('QuietAction' as never))

const switchRow = (tree: TestRenderer.ReactTestRenderer) =>
  tree.root.findAllByType('PlateRow' as never).find((row) => row.props.toggle)!

const rendered = (node: unknown) => {
  let tree!: TestRenderer.ReactTestRenderer
  act(() => {
    tree = TestRenderer.create(node as never)
  })
  return tree.root
}

const glyphNames = (node: unknown) => rendered(node).findAllByType('ChromeGlyph' as never).map((glyph) => glyph.props.name)

const openMarks = (node: unknown) => rendered(node).findAllByType('RowChevron' as never)

describe('[AstrologyLayerDetail]', () => {
  it('Given the layer on or off, should say the state in words under the switch', () => {
    expect(switchRow(renderDetail(completeUser).tree).props.sub).toBe('you.birth.astrology.state.on')
    expect(switchRow(renderDetail(null).tree).props.sub).toBe('you.birth.astrology.state.off')
  })

  it('Given complete data, should lead rows with calendar, clock and place tiles and lock date and place', () => {
    const rows = settingsRows(renderDetail(completeUser).tree).slice(0, 3)
    expect(rows.map((row) => glyphNames(row.props.leading))).toEqual([['calendar'], ['clock'], ['place']])
    expect(rows.map((row) => glyphNames(row.props.trailing))).toEqual([['lock'], [], ['lock']])
    expect(openMarks(rows[1]!.props.trailing)).toHaveLength(1)
  })

  it('Given no birth data, should show the open mark on every row and no lock', () => {
    const rows = settingsRows(renderDetail(null).tree).slice(0, 3)
    rows.forEach((row) => {
      expect(glyphNames(row.props.trailing)).toEqual([])
      expect(openMarks(row.props.trailing)).toHaveLength(1)
    })
  })

  it('Given no birth data, should show the off switch and three prompted birth rows', () => {
    const { tree } = renderDetail(null)
    expect(tree.root.findAllByType('PlateRow' as never).find((row) => row.props.toggle)!.props.toggle.on).toBe(false)
    expect(settingsRows(tree).map((row) => row.props.label)).toEqual([
      'you.birth.date.label',
      'you.birth.time.label',
      'you.birth.place.label',
    ])
    expect(settingsRows(tree).map((row) => row.props.sub)).toEqual([
      'you.birth.not-added',
      'you.birth.not-added',
      'you.birth.not-added',
    ])
  })

  it('Given complete enabled data, should show On values and the quiet removal row', () => {
    const { tree } = renderDetail(completeUser)
    expect(tree.root.findAllByType('PlateRow' as never).find((row) => row.props.toggle)!.props.toggle.on).toBe(true)
    expect(settingsRows(tree).map((row) => row.props.sub)).toEqual([
      '1 Jan 1990',
      '01:05',
      'Barcelona, Spain',
      undefined,
    ])
    expect(settingsRows(tree)[3]!.props.label).toBe('you.birth.remove.label')
    expect(settingsRows(tree)[3]!.props.tone).toBe('tertiary')
  })

  it('Given only a resumable date draft, should keep removal available', () => {
    const partialUser = {
      astrologyEnabled: false,
      birthDate: '1990-01-01',
    } as Models.User
    const { tree } = renderDetail(partialUser)
    expect(settingsRows(tree).map((row) => row.props.label)).toContain(
      'you.birth.remove.label',
    )
  })

  it('Given a direct birth-row press, should open that field without pending consent', () => {
    const { tree, onOpenDetail } = renderDetail(completeUser)
    settingsRows(tree)[1]!.props.onPress()
    expect(onOpenDetail).toHaveBeenCalledWith({ kind: 'birth-time' })
  })

  it('Given switch-on with missing details, should route to the first missing field', () => {
    const partialUser = {
      astrologyEnabled: false,
      birthDate: '1990-01-01',
    } as Models.User
    const { tree, onOpenDetail, track } = renderDetail(partialUser)
    tree.root.findAllByType('PlateRow' as never).find((row) => row.props.toggle)!.props.toggle.onChange(true)
    expect(onOpenDetail).toHaveBeenCalledWith({ kind: 'birth-time', pendingEnable: true })
    expect(track).not.toHaveBeenCalled()
  })

  it('Given the missing field is filled, should save true only once the data is complete', () => {
    const { tree, onOpenDetail, track, handleAstrologyLayerChange } = renderDetail(completeUser)
    switchRow(tree).props.toggle.onChange(true)
    expect(onOpenDetail).not.toHaveBeenCalled()
    track.mock.calls[0]![1]()
    expect(handleAstrologyLayerChange).toHaveBeenCalledWith(true)
  })

  it('Given complete details, should save switch changes without opening an editor', () => {
    const { tree, onOpenDetail, track } = renderDetail(completeUser)
    tree.root.findAllByType('PlateRow' as never).find((row) => row.props.toggle)!.props.toggle.onChange(false)
    expect(track).toHaveBeenCalledWith('astrology', expect.any(Function))
    expect(onOpenDetail).not.toHaveBeenCalled()
  })
})
