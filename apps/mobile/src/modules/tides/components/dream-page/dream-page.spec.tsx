import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { type Models } from '@tides/models'
import { clearQueryStore } from '@tides/react-kit'

const mocks = vi.hoisted(() => ({
  get: vi.fn(),
  stored: null as Record<string, { dayKey: string; note: string; keptAt: string }> | null,
  discard: vi.fn(async (_ids: readonly string[]) => true),
  restore: vi.fn(async (_records: unknown) => true),
}))
vi.mock('react-native', () => {
  const primitive = (name: string) => (props: Record<string, unknown>) => createElement(name, props, props.children as never)
  return { View: primitive('View'), Text: primitive('Text'), ScrollView: primitive('ScrollView'), StyleSheet: { create: (value: unknown) => value } }
})
vi.mock('react-native-reanimated', () => ({
  default: { View: (props: Record<string, unknown>) => createElement('AnimatedView', props, props.children as never) },
  Easing: { bezier: () => (t: number) => t },
  FadeIn: { duration: () => ({ easing: () => ({ tag: 'FadeIn' }) }) },
}))
vi.mock('../../../../common/hooks/use-reduce-motion', () => ({ useReduceMotion: () => false }))
vi.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ bottom: 34, top: 59 }) }))
vi.mock('@tides/ui', () => {
  const primitive = (name: string) => (props: Record<string, unknown>) => createElement(name, props, props.children as never)
  return { PlateGroup: primitive('PlateGroup'), PlateRow: primitive('PlateRow'), QuietAction: primitive('QuietAction'), ScrollEdgeMask: primitive('ScrollEdgeMask'), SectionHeader: primitive('SectionHeader') }
})
vi.mock('@tides/ui/theme', () => ({ useTheme: () => ({ scheme: 'dark' }), byScheme: () => () => new Proxy({}, { get: () => ({}) }) }))
vi.mock('../../../../common/hooks/use-capped-line-height', () => ({ useCappedLineHeight: (value: number) => value }))
vi.mock('../../../language', () => ({ useTranslate: () => (key: string, vars?: Record<string, string>) => vars ? `${key}:${Object.values(vars).join('|')}` : key }))
vi.mock('../../../../core/services/auth', () => ({ apiClient: { get: mocks.get } }))
vi.mock('../../you/hooks/use-scroll-offset', () => ({ useScrollOffset: () => ({ scrollY: { value: 0 }, handleScroll: () => {} }) }))
vi.mock('../page-back-pill', () => ({ PageBackPill: (props: Record<string, unknown>) => createElement('PageBackPill', props) }))
vi.mock('../page-chrome-row', () => ({ PageChromeRow: (props: Record<string, unknown>) => createElement('PageChromeRow', props, props.children as never) }))
vi.mock('./dream-page-skeleton', () => ({ DreamPageSkeleton: (props: Record<string, unknown>) => createElement('DreamPageSkeleton', props) }))
vi.mock('../label-page/page-line', () => ({ PageLine: (props: Record<string, unknown>) => createElement('PageLine', props) }))

vi.mock('../../tides.layout', () => ({ MOOD_WORD_KEYS: ['w0', 'w1', 'w2', 'w3', 'w4'] }))
vi.mock('../../hooks/journey-entry-view', () => ({ moodLabelFromDescriptor: (slot: number, _descriptor: string, words: string[]) => words[slot] }))
vi.mock('../../lib/scroll-edge-bands', () => ({ statusBarEdgeBand: () => ({}) }))

vi.mock('../../../../core/services/cache', () => ({
  readDreamWords: () => mocks.stored,
  subscribeDreamWords: () => () => {},
  dreamWordsOn: (kept: Record<string, { dayKey: string; note: string }> | null, dayKey: string) => {
    const records = Object.fromEntries(Object.entries(kept ?? {}).filter(([, words]) => words.dayKey === dayKey))
    const ids = Object.keys(records)
    return ids.length === 0 ? null : { note: ids.map((id) => records[id]!.note).join('\n\n'), ids, records }
  },
  discardDreamWords: mocks.discard,
  restoreDreamWords: mocks.restore,
}))
vi.mock('./dream-words-plate', () => ({ DreamWordsPlate: (props: Record<string, unknown>) => createElement('DreamWordsPlate', props) }))
vi.mock('../../hooks/dream-list-cache', () => ({ readDreamList: () => [] }))

import { DreamPage } from './dream-page'

const link = (id: string, day: string): Models.DiaryDayLink => ({
  moodEntryId: id, localDayKey: day, capturedAt: `${day}T12:00:00.000Z`, moodSlot: 1, descriptor: 'x', intensity: 2, title: null,
})
const DREAM = { id: 'd1', localDayKey: '2026-10-29', text: 'Agua hasta las rodillas.', moodSlot: 1, descriptor: 'x' } as Models.DreamEntry
const pageOf = (before: Models.DiaryDayLink | null, after: Models.DiaryDayLink | null) =>
  ({ dream: DREAM, labels: [], support: false, extractionState: 'off', before, after }) as Models.DreamPage

let renderer!: TestRenderer.ReactTestRenderer
const mount = async (extra: Record<string, unknown> = {}) => {
  const onOpenDay = vi.fn()
  const onBack = vi.fn()
  await act(async () => { renderer = TestRenderer.create(createElement(DreamPage, { dreamId: 'd1', backLabel: 'Diario', onBack, onOpenDay, ...extra })) })
  return { onOpenDay, onBack }
}
const all = (type: string) => renderer.root.findAllByType(type as never)

beforeEach(() => { clearQueryStore(); vi.clearAllMocks(); mocks.stored = null })
afterEach(() => { act(() => renderer.unmount()) })

describe('[DreamPage]', () => {
  it('Given a dream with both neighbours, should show its words and two day rows that open those days', async () => {
    mocks.get.mockResolvedValue(pageOf(link('e1', '2026-10-28'), link('e2', '2026-10-29')))
    const { onOpenDay } = await mount()
    expect(mocks.get).toHaveBeenCalledWith('/dreams/d1/page')
    expect(all('Text').map((node) => node.props.children)).toContain('Agua hasta las rodillas.')
    const rows = all('PlateRow')
    expect(rows).toHaveLength(2)
    act(() => rows[1]!.props.onPress())
    expect(onOpenDay).toHaveBeenCalledWith('e2')
  })

  it('Given the dream is still loading, should show the skeleton with the pill label and no page', async () => {
    mocks.get.mockReturnValue(new Promise(() => {}))
    await mount({ backLabel: 'Volver' })
    expect(all('DreamPageSkeleton')[0]!.props).toMatchObject({ backLabel: 'Volver' })
    expect(all('Text')).toHaveLength(0)
  })

  it('Given the dream loads, should drop the skeleton, float the pill and seat the text under it', async () => {
    mocks.get.mockResolvedValue(pageOf(null, null))
    await mount()
    expect(all('DreamPageSkeleton')).toHaveLength(0)
    expect(all('PageBackPill')[0]!.props.label).toBe('Diario')
    expect(all('ScrollView')[0]!.props.contentContainerStyle[1]).toMatchObject({ paddingTop: 59 + 44 + 16 })
  })

  it('Given no day before and none after, should omit the whole Between section', async () => {
    mocks.get.mockResolvedValue(pageOf(null, null))
    await mount()
    expect(all('PlateRow')).toHaveLength(0)
    expect(all('SectionHeader')).toHaveLength(0)
  })

  it('Given only a day after, should show that single row and invent no other', async () => {
    mocks.get.mockResolvedValue(pageOf(null, link('e2', '2026-10-29')))
    await mount()
    expect(all('PlateRow').map((row) => row.props.label)).toEqual([expect.stringContaining('dream.page.after')])
  })

  it('Given no label, reading, reply or intensity sections, should render none of them', async () => {
    mocks.get.mockResolvedValue({ ...pageOf(null, null), labels: [{ labelId: 'l1' }] })
    await mount()
    const texts = all('Text').map((node) => String(node.props.children))
    expect(texts.some((text) => text.includes('labels') || text.includes('reading') || text.includes('reply'))).toBe(false)
  })

  it('Given canEdit allows it, should offer the edit action with the loaded dream', async () => {
    mocks.get.mockResolvedValue(pageOf(null, null))
    const onEdit = vi.fn()
    await mount({ canEdit: () => true, onEdit })
    act(() => all('QuietAction')[0]!.props.onPress())
    expect(onEdit).toHaveBeenCalledWith(DREAM)
  })

  it('Given canEdit refuses, should offer no edit action', async () => {
    mocks.get.mockResolvedValue(pageOf(null, null))
    await mount({ canEdit: () => false, onEdit: vi.fn() })
    expect(all('QuietAction')).toHaveLength(0)
  })

  it('Given the request fails, should keep the floating pill, drop the skeleton and offer a retry line', async () => {
    mocks.get.mockRejectedValue(new Error('offline'))
    const { onBack } = await mount()
    expect(all('PageBackPill')[0]!.props.label).toBe('Diario')
    expect(all('DreamPageSkeleton')).toHaveLength(0)
    act(() => all('PageBackPill')[0]!.props.onPress())
    expect(onBack).toHaveBeenCalled()
    expect(all('PageLine')[0]!.props.text).toBe('dream.page.error')
  })

  it('Given conflict words kept for this night, should show them on a plate and offer to continue only when the dream can be edited', async () => {
    mocks.stored = { 'outbox:1': { dayKey: '2026-10-29', note: 'otro tramo', keptAt: '2026-10-29T08:00:00.000Z' } }
    mocks.get.mockResolvedValue(pageOf(null, null))
    const onEdit = vi.fn()
    await mount({ canEdit: () => true, onEdit })
    const plate = all('DreamWordsPlate')[0]!
    expect(plate.props.kept.note).toBe('otro tramo')
    act(() => plate.props.onContinue())
    expect(onEdit).toHaveBeenCalledWith(DREAM)
  })

  it('Given conflict words and a dream that cannot be edited, should offer letting them go and no continue', async () => {
    mocks.stored = { 'outbox:1': { dayKey: '2026-10-29', note: 'otro tramo', keptAt: '2026-10-29T08:00:00.000Z' } }
    mocks.get.mockResolvedValue(pageOf(null, null))
    await mount({ canEdit: () => false, onEdit: vi.fn() })
    const plate = all('DreamWordsPlate')[0]!
    expect(plate.props.onContinue).toBeUndefined()
    await act(async () => { plate.props.onLetGo() })
    expect(mocks.discard).toHaveBeenCalledWith(['outbox:1'])
  })

  it('Given conflict words kept for another night, should show no plate', async () => {
    mocks.stored = { 'outbox:1': { dayKey: '2026-10-20', note: 'otro tramo', keptAt: '2026-10-20T08:00:00.000Z' } }
    mocks.get.mockResolvedValue(pageOf(null, null))
    await mount()
    expect(all('DreamWordsPlate')).toHaveLength(0)
  })
})
