import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { Models } from '@tides/models'
import { ecoBottomReserve, sizes } from '@tides/styleguide'
import { coverChromeGeometry, statusBarEdgeBand } from '../lib/scroll-edge-bands'

const mocks = vi.hoisted(() => ({
  carried: true, user: null as Models.User | null,
  insights: [] as Models.InsightItem[], refetch: vi.fn(async () => {}), retry: vi.fn(async () => {}),
  slot: { kind: 'pending' } as Record<string, unknown>,
  planetRows: [] as unknown[],
  natal: { state: 'no-birth-data' } as Record<string, unknown>,
  overArt: true, restUntil: -1, coverScroll: vi.fn(),
}))
vi.mock('react-native', () => ({
  View: 'View', Text: 'Text', ScrollView: 'ScrollView', RefreshControl: 'RefreshControl',
  StyleSheet: { create: (styles: unknown) => styles },
}))
vi.mock('react-native-reanimated', () => ({
  default: { View: 'AnimatedView' }, Easing: { bezier: () => (t: number) => t },
}))
vi.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0 }) }))
vi.mock('@tides/ui', () => ({
  ScrollEdgeMask: (props: { children: ReactNode }) => createElement('ScrollEdgeMask', props, props.children),
  SectionHeader: 'SectionHeader', usePlatformFeature: () => mocks.carried,
}))
vi.mock('../components/page-back-pill', () => ({ PageBackPill: 'PageBackPill' }))
vi.mock('../components/page-chrome-row', () => ({ PageChromeRow: (props: { children: ReactNode }) => createElement('PageChromeRow', props, props.children) }))
vi.mock('../../../common/components', () => ({ SkyCanvas: 'SkyCanvas' }))
vi.mock('../../../common/hooks/use-reduce-motion', () => ({ useReduceMotion: () => true }))
vi.mock('../../../core/services/auth', () => ({ useAuth: () => ({ user: mocks.user }) }))
vi.mock('../../language', () => ({ useTranslate: () => (key: string) => key }))
vi.mock('../../../common/components/astro-art', () => ({ AstroArt: 'AstroArt' }))
vi.mock('../you/hooks/use-cover-scroll', () => ({ useCoverScroll: (restUntil: number) => { mocks.restUntil = restUntil; return { scrollY: { value: 0 }, handleScroll: mocks.coverScroll, isOverCover: mocks.overArt } } }))
vi.mock('../you/components/natal-row', () => ({ NatalRow: 'NatalRow' }))
vi.mock('../you/components/natal-sky-host', () => ({ NatalSkyHost: 'NatalSkyHost' }))
vi.mock('../you/components/natal-wheel', () => ({ readNatalWheel: () => ({ wheel: true }) }))
vi.mock('../you/hooks/use-natal-content', () => ({ useNatalContent: (user: unknown) => (user === null ? { state: 'no-birth-data' } : mocks.natal) }))
vi.mock('../hooks/use-active-insights', () => ({
  useActiveInsights: () => ({ insights: mocks.insights, refetch: mocks.refetch }),
}))
vi.mock('../echoes/top-slot/hooks/use-top-slot', () => ({ useTopSlot: () => ({ slot: mocks.slot, retryHoroscope: mocks.retry }) }))
vi.mock('../echoes/top-slot', () => ({ TopSlot: 'TopSlot' }))
vi.mock('../echoes/sky-plate', () => ({ SkyPlate: 'SkyPlate' }))
vi.mock('../components/diary/diary-page-error', () => ({ DiaryPageError: 'DiaryPageError' }))
vi.mock('../echoes/lib/select-sky-plate', () => ({ selectSkyPlate: () => mocks.planetRows }))
vi.mock('./hooks/use-echoes-scroll', () => ({ useEchoesScroll: () => ({ scrollY: { value: 0 }, timeOfDay: 'evening', handleScroll: vi.fn(), insetTop: 40 }) }))
vi.mock('../lib/notice-enter-choreography', () => ({ noticeEnterChoreography: () => ({ titleEntering: 'title-entering', topSlotEntering: 'top-slot-entering', rubricEntering: undefined, planetRowEntering: () => undefined }) }))
import { SkyView } from './Sky.view'

const mount = () => {
  const onBack = vi.fn()
  let tree!: TestRenderer.ReactTestRenderer
  act(() => { tree = TestRenderer.create(createElement(SkyView, { backLabel: 'Ecos', onBack })) })
  return { tree, onBack }
}
const complete = {
  astrologyEnabled: true, birthDate: '1990-01-01', birthTime: '12:00', birthPlace: 'Barcelona', birthPlaceLat: 41, birthPlaceLng: 2,
}
beforeEach(() => {
  mocks.carried = true; mocks.insights = []; mocks.planetRows = []; mocks.natal = { state: 'no-birth-data' }; mocks.slot = { kind: 'pending' }
  mocks.user = { astrologyEnabled: false, locationLat: 41, locationLng: 2 } as Models.User
  mocks.overArt = true; mocks.coverScroll.mockClear(); mocks.refetch.mockClear(); mocks.retry.mockClear()
})
const types = (tree: TestRenderer.ReactTestRenderer, type: string) => tree.root.findAllByType(type as never)

describe('El cielo', () => {
  it('renders no instruments and no inner astrology header', () => {
    mocks.user = { ...mocks.user, ...complete } as Models.User
    const { tree } = mount()
    for (const type of ['MoonInstrument', 'LightInstrument', 'WarmthInstrument', 'RoomInstrument']) expect(types(tree, type)).toHaveLength(0)
    expect(types(tree, 'SectionHeader').map((node) => node.props.title)).toEqual(['sky.page.title'])
    expect(types(tree, 'SectionHeader')[0]!.props.sub).toBe('sky.page.sub')
    act(() => tree.unmount())
  })
  it('orders the header, the top slot card and the plate', () => {
    mocks.user = { ...mocks.user, ...complete } as Models.User
    mocks.planetRows = [{ id: 'sun' }]
    const { tree } = mount()
    const order = tree.root.findAll((node) => ['SectionHeader', 'TopSlot', 'SkyPlate'].includes(node.type as string)).map((node) => node.type)
    expect(order).toEqual(['SectionHeader', 'TopSlot', 'SkyPlate'])
    expect(types(tree, 'TopSlot')[0]!.props).toMatchObject({ kind: 'pending', card: true })
    act(() => tree.unmount())
  })
  it('provides the typed back action without a navigation container', () => {
    const { tree, onBack } = mount()
    tree.root.findByType('PageBackPill' as never).props.onPress()
    expect(onBack).toHaveBeenCalledTimes(1)
    act(() => tree.unmount())
  })
  it.each([false, true])('requires the complete bundle for planet rows with intent %s', (intent) => {
    mocks.user = { ...mocks.user, astrologyEnabled: intent, birthDate: '1990-01-01' } as Models.User
    mocks.planetRows = [{ id: 'sun' }]
    const { tree } = mount()
    expect(types(tree, 'SkyPlate')[0]!.props.rows).toEqual([])
    act(() => tree.unmount())
  })
  it('hands the plate its rows only with effective astrology', () => {
    mocks.user = { ...mocks.user, ...complete } as Models.User
    mocks.planetRows = [{ id: 'sun' }]
    const { tree } = mount()
    expect(types(tree, 'SkyPlate')[0]!.props.rows).toEqual([{ id: 'sun' }])
    act(() => tree.unmount())
  })
  it('renders no astrology rows on iOS even for a complete opted-in account', () => {
    mocks.carried = false
    mocks.user = { ...mocks.user, ...complete } as Models.User
    mocks.planetRows = [{ id: 'sun' }]
    const { tree } = mount()
    expect(types(tree, 'SkyPlate')[0]!.props.rows).toEqual([])
    act(() => tree.unmount())
  })
  it('masks the status-bar edge in every scheme, pads the content instead of offsetting the viewport and offsets the spinner', () => {
    const { tree } = mount()
    expect(tree.root.findByType('ScrollEdgeMask' as never).props).toMatchObject({ ...statusBarEdgeBand(40), everyScheme: true })
    expect(tree.root.findByType('ScrollView' as never).props.contentContainerStyle).toEqual({ paddingBottom: ecoBottomReserve(0) })
    const content = tree.root.findByType('ScrollView' as never).children[0] as TestRenderer.ReactTestInstance
    expect(content.props).toMatchObject({ collapsable: false, style: { paddingTop: 40 + 44 + 16 } })
    expect(tree.root.findByType('ScrollView' as never).props.refreshControl.props.progressViewOffset).toBe(40)
    act(() => tree.unmount())
  })
  it('shows a page-level title that rises on open', () => {
    const { tree } = mount()
    expect(types(tree, 'SectionHeader')[0]!.props.level).toBe('page')
    expect(types(tree, 'AnimatedView').some((node) => node.props.entering === 'title-entering' && node.findAllByType('SectionHeader' as never).length === 1)).toBe(true)
    act(() => tree.unmount())
  })
  it('consumes the top-slot entering on the wrapper that holds the card and the plate', () => {
    const { tree } = mount()
    expect(types(tree, 'AnimatedView').find((node) => node.props.entering === 'top-slot-entering')).toBeDefined()
    act(() => tree.unmount())
  })
})

describe('El cielo with the layer on', () => {
  const readyNatal = { state: 'content', chart: {}, content: { kind: 'ready' } }
  it('renders the cielo header fading to the canvas, a floating pill on the image, and the today rubric', () => {
    mocks.user = { ...mocks.user, ...complete } as Models.User
    mocks.planetRows = [{ id: 'sun' }]
    const { tree } = mount()
    expect(types(tree, 'AstroArt')[0]!.props).toMatchObject({ artKey: 'cielo', fade: 'canvas' })
    expect(types(tree, 'PageBackPill')[0]!.props).toMatchObject({ onImage: true, label: 'Ecos' })
    expect(types(tree, 'SkyPlate')[0]!.props.labelKey).toBe('sky.today.title')
    act(() => tree.unmount())
  })
  it('puts the art in flow with no inset above it, the pill floating over everything and the title below the art', () => {
    mocks.user = { ...mocks.user, ...complete } as Models.User
    const { tree } = mount()
    const content = tree.root.findByType('ScrollView' as never).children[0] as TestRenderer.ReactTestInstance
    expect(content.props.style).toBeUndefined()
    const order = tree.root.findAll((node) => ['AstroArt', 'SectionHeader'].includes(node.type as string)).map((node) => node.type)
    expect(order).toEqual(['AstroArt', 'SectionHeader'])
    expect(types(tree, 'PageBackPill')[0]!.parent!.type).toBe('PageChromeRow')
    expect(tree.root.findByType('ScrollView' as never).findAllByType('PageBackPill' as never)).toHaveLength(0)
    act(() => tree.unmount())
  })
  it.each([true, false])('hands the status bar to the art only while it is under it (%s)', (overArt) => {
    mocks.user = { ...mocks.user, ...complete } as Models.User
    mocks.overArt = overArt
    const { tree } = mount()
    expect(types(tree, 'AstroArt')[0]!.props.ownsStatusBar).toBe(overArt)
    expect(mocks.restUntil).toBe(coverChromeGeometry(40, sizes.astro.skyHeader).flipAt)
    expect(tree.root.findByType('ScrollEdgeMask' as never).props.restUntil).toBe(coverChromeGeometry(40, sizes.astro.skyHeader).restUntil)
    act(() => tree.unmount())
  })
  it('opens the natal story from the door and closes it again', () => {
    mocks.user = { ...mocks.user, ...complete } as Models.User
    mocks.natal = readyNatal
    const { tree } = mount()
    expect(types(tree, 'NatalSkyHost')[0]!.props.open).toBe(false)
    act(() => types(tree, 'NatalRow')[0]!.props.onPress())
    expect(types(tree, 'NatalSkyHost')[0]!.props.open).toBe(true)
    act(() => types(tree, 'NatalSkyHost')[0]!.props.onClose())
    expect(types(tree, 'NatalSkyHost')[0]!.props.open).toBe(false)
    act(() => tree.unmount())
  })
})

describe('El cielo with the layer off', () => {
  it('renders without art or door, with the same floating pill that names Ecos and stays off the image', () => {
    mocks.natal = { state: 'content', chart: {}, content: { kind: 'ready' } }
    const { tree } = mount()
    expect(types(tree, 'AstroArt')).toHaveLength(0)
    expect(types(tree, 'NatalRow')).toHaveLength(0)
    expect(types(tree, 'PageBackPill')[0]!.props).toMatchObject({ onImage: false, label: 'Ecos' })
    expect(types(tree, 'Text')).toHaveLength(0)
    expect(tree.root.findByType('ScrollEdgeMask' as never).props.restUntil).toBe(0)
    act(() => tree.unmount())
  })
})

describe('El cielo nothing-to-show fallback', () => {
  it('retries like pull-to-refresh: refetches the insights and retries the horoscope', async () => {
    mocks.slot = { kind: 'none' }
    const { tree } = mount()
    await act(async () => { types(tree, 'DiaryPageError')[0]!.props.onRetry() })
    expect(mocks.refetch).toHaveBeenCalledOnce()
    expect(mocks.retry).toHaveBeenCalledOnce()
    act(() => tree.unmount())
  })
  it('shows the error line and retry only when the slot is none and there are no planet rows', () => {
    mocks.slot = { kind: 'none' }
    const { tree } = mount()
    const fallback = types(tree, 'DiaryPageError')
    expect(fallback).toHaveLength(1)
    expect(fallback[0]!.props.onRetry).not.toBe(mocks.retry)
    expect(types(tree, 'TopSlot')).toHaveLength(0)
    act(() => tree.unmount())
  })
  it.each([
    ['a pending slot', { kind: 'pending' }, false],
    ['a reading slot', { kind: 'reading' }, false],
    ['an invitation slot', { kind: 'invitation' }, false],
    ['planet rows', { kind: 'none' }, true],
  ])('does not show it with %s', (_label, slot, withRows) => {
    mocks.user = { ...mocks.user, ...complete } as Models.User
    mocks.slot = slot
    mocks.planetRows = withRows ? [{ id: 'sun' }] : []
    const { tree } = mount()
    expect(types(tree, 'DiaryPageError')).toHaveLength(0)
    act(() => tree.unmount())
  })
})
