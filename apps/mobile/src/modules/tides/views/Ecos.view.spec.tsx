import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { type Models } from '@tides/models'

const env = vi.hoisted(() => ({
  platform: 'android', astrologyEffective: true, entryCount: 1, patterns: [] as Models.InsightItem[], weekly: null as Models.InsightItem | null,
  overview: null as Models.EchoesOverview | null, overviewLoading: false, overviewError: false,
  threads: null as Models.OpenThreads | null, threadsError: false,
  view: null as Models.AwarenessView | null, pick: null as Models.AwarenessImpression | null, reduceMotion: true,
  refetchOverview: vi.fn(), refetchThreads: vi.fn(), horoscopeHook: vi.fn(), apiGet: vi.fn(), apiPost: vi.fn(),
  onScroll: vi.fn(),
}))
vi.mock('react-native', () => ({
  View: 'View', ScrollView: 'ScrollView', Platform: { get OS() { return env.platform } },
  StyleSheet: { create: (value: unknown) => value },
}))
vi.mock('react-native-reanimated', () => {
  const builder = { duration: () => builder, easing: () => builder }
  return {
    Easing: { bezier: () => (value: number) => value },
    LinearTransition: builder,
    default: { View: (props: { children?: ReactNode }) => createElement('AnimatedView', props, props.children) },
  }
})
vi.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 20, bottom: 0 }) }))
vi.mock('@tides/ui', () => ({
  SectionHeader: 'SectionHeader',
  TitleRow: (props: { children?: ReactNode; trailing?: ReactNode }) => createElement('TitleRow', null, props.children, props.trailing),
  ScrollEdgeMask: (props: { children: ReactNode }) => props.children,
}))
vi.mock('../components/avatar-button', () => ({ AvatarButton: 'AvatarButton' }))
vi.mock('../../../common/components', () => ({ SkyCanvas: 'SkyCanvas' }))
vi.mock('../../../common/hooks/use-reduce-motion', () => ({ useReduceMotion: () => env.reduceMotion }))
vi.mock('../../../core/services/auth', () => ({
  useAuth: () => ({ user: { entryCount: env.entryCount } }),
  apiClient: { get: env.apiGet, post: env.apiPost },
}))
vi.mock('../../language', () => ({ useTranslate: () => (key: string) => key, useLanguage: () => ({ language: 'en' }) }))
vi.mock('../awareness/lib/select-echoes-impression', () => ({ selectEchoesImpression: () => env.pick }))
vi.mock('../awareness/hooks/use-awareness-view', () => ({ useAwarenessView: () => ({ view: env.view }) }))
vi.mock('../hooks/use-active-insights', () => ({ useActiveInsights: () => ({ insights: env.patterns }) }))
vi.mock('../hooks/use-insight-poller', () => ({ useWeeklyReflection: () => ({ weekly: env.weekly }) }))
vi.mock('../hooks/use-weekly-horoscope', () => ({ useWeeklyHoroscope: env.horoscopeHook }))
vi.mock('../echoes/hooks/use-echoes-overview', () => ({
  useEchoesOverview: () => ({
    overview: env.overview, isLoading: env.overviewLoading, isError: env.overviewError, refetch: env.refetchOverview,
  }),
}))
vi.mock('../echoes/hooks/use-open-threads', () => ({
  useOpenThreads: () => ({ threads: env.threads, isLoading: false, isError: env.threadsError, refetch: env.refetchThreads }),
}))
vi.mock('../lib/ecos-enter-choreography', () => ({
  ecosEnterChoreography: () => ({ titleEntering: { title: true }, sectionEntering: (slot: number) => ({ slot }) }),
}))
vi.mock('../echoes/ecos-states', () => ({ EcosState: 'EcosState' }))
vi.mock('../echoes/noticed-box', () => ({ NoticedBox: 'NoticedBox' }))
vi.mock('../echoes/letter-box', () => ({ LetterBox: 'LetterBox' }))
vi.mock('../echoes/themes-slot', () => ({ ThemesSlot: 'ThemesSlot' }))
vi.mock('../echoes/still-open-box', () => ({ StillOpenBox: 'StillOpenBox' }))
vi.mock('../echoes/patterns-box', () => ({ PatternsBox: 'PatternsBox' }))
vi.mock('../echoes/sky-slot', () => ({ SkySlot: 'SkySlot' }))
vi.mock('./hooks/use-echoes-scroll', () => ({
  useEchoesScroll: () => ({ scrollY: { value: 0 }, timeOfDay: 'evening', handleScroll: env.onScroll, insetTop: 20 }),
}))
import { EcosView, type EcosViewProps } from './Ecos.view'

const props = (): EcosViewProps => ({
  onOpenLabel: vi.fn(), onOpenSky: vi.fn(), onOpenLetter: vi.fn(), onOpenAstrologySettings: vi.fn(), onOpenReadingSettings: vi.fn(), onResumeThread: vi.fn(),
})
const mount = (callbacks = props()) => {
  let tree!: TestRenderer.ReactTestRenderer
  act(() => { tree = TestRenderer.create(createElement(EcosView, callbacks)) })
  return { tree, callbacks }
}
const host = (tree: TestRenderer.ReactTestRenderer, type: string) => tree.root.findByType(type as never)
const all = (tree: TestRenderer.ReactTestRenderer, type: string) => tree.root.findAllByType(type as never)
const letter = { id: 'letter', title: 'A letter', body: 'Body.' } as Models.InsightItem
const populated: Models.EchoesOverview = {
  themes: [], people: [{ labelId: 'p', kind: 'person', key: 'Marta', display: 'Marta' }], places: [], firstDayKey: '2026-10-15',
}
const pattern = { id: 'pattern', body: 'earned', contextJson: { templateId: 'pattern-weather-kind' } } as Models.InsightItem

beforeEach(() => {
  Object.assign(env, {
    platform: 'android', astrologyEffective: true, entryCount: 1, patterns: [], weekly: null, overview: populated, overviewLoading: false,
    overviewError: false, threads: { items: [], nextCursor: null }, threadsError: false, view: null, pick: null, reduceMotion: true,
  })
  env.refetchOverview.mockReset(); env.refetchThreads.mockReset(); env.horoscopeHook.mockReset()
  env.apiGet.mockReset(); env.apiPost.mockReset()
})

describe('Ecos view contract', () => {
  it('assembles the six boxes in their fixed order with slots 0 to 5', () => {
    env.weekly = letter; env.patterns = [pattern]
    env.threads = { items: [{ id: 't' }], nextCursor: null } as unknown as Models.OpenThreads
    const { tree } = mount()
    const types = ['NoticedBox', 'LetterBox', 'ThemesSlot', 'StillOpenBox', 'PatternsBox', 'SkySlot']
    const ordered = tree.root.findAll((node) => typeof node.type === 'string' && types.includes(node.type))
    expect(ordered.map((node) => node.type)).toEqual(types)
    expect(ordered.map((node) => node.props.entering.slot)).toEqual([0, 1, 2, 3, 4, 5])
  })
  it('draws the sky without its star dots', () => {
    expect(host(mount().tree, 'SkyCanvas').props.showStars).toBe(false)
  })
  it('gives the page its title and one subtitle and no section titles of its own', () => {
    const headers = all(mount().tree, 'SectionHeader')
    expect(headers).toHaveLength(1)
    expect(headers[0]!.props).toMatchObject({ level: 'page', title: 'nav.notice', sub: 'echoes.sub' })
  })
  it('renders entering motion and a settle-free layout under reduce motion', () => {
    const { tree } = mount()
    expect(host(tree, 'ThemesSlot').props.entering).toBeDefined()
    expect(host(tree, 'ThemesSlot').props.layout).toBeUndefined()
  })
  it('settles removals with a layout transition when motion is allowed', () => {
    env.reduceMotion = false
    expect(host(mount().tree, 'ThemesSlot').props.layout).toBeDefined()
  })
  it('caps the repeats at two findings', () => {
    env.patterns = [pattern, { ...pattern, id: 'two' }, { ...pattern, id: 'three' }]
    expect(host(mount().tree, 'PatternsBox').props.findings).toHaveLength(2)
  })
  it('hands the themes slot the loading state while the first load has no data', () => {
    env.overview = null; env.overviewLoading = true
    const slot = host(mount().tree, 'ThemesSlot')
    expect(slot.props).toMatchObject({ overview: null, isFirstLoad: true, hasFailed: false })
  })
  it('keeps every other box mounted while the first load has no data', () => {
    env.overview = null; env.overviewLoading = true; env.weekly = letter; env.patterns = [pattern]
    const { tree } = mount()
    for (const type of ['NoticedBox', 'LetterBox', 'StillOpenBox', 'PatternsBox', 'SkySlot']) expect(all(tree, type)).toHaveLength(1)
  })
  it('hands the themes slot the failure with a retry for both refetches', () => {
    env.overview = null; env.overviewError = true
    const slot = host(mount().tree, 'ThemesSlot')
    expect(slot.props).toMatchObject({ isFirstLoad: false, hasFailed: true })
    act(() => slot.props.onRetry())
    expect(env.refetchOverview).toHaveBeenCalledOnce(); expect(env.refetchThreads).toHaveBeenCalledOnce()
  })
  it('keeps the other boxes mounted, in order, when the overview failed', () => {
    env.overview = null; env.overviewError = true; env.weekly = letter; env.patterns = [pattern]
    const { tree } = mount()
    const types = ['NoticedBox', 'LetterBox', 'ThemesSlot', 'StillOpenBox', 'PatternsBox', 'SkySlot']
    expect(tree.root.findAll((node) => typeof node.type === 'string' && types.includes(node.type)).map((node) => node.type)).toEqual(types)
  })
  it('shows the empty composition between box 1 and the sky when nothing else has anything to say', () => {
    env.overview = { themes: [], people: [], places: [], firstDayKey: null }
    const { tree } = mount()
    const types = ['NoticedBox', 'EcosState', 'SkySlot']
    expect(tree.root.findAll((node) => typeof node.type === 'string' && types.includes(node.type)).map((node) => node.type)).toEqual(types)
    expect(host(tree, 'EcosState').props.kind).toBe('empty')
    for (const type of ['LetterBox', 'ThemesSlot', 'StillOpenBox', 'PatternsBox']) expect(all(tree, type)).toHaveLength(0)
  })
  it('does not call empty while the threads are still unsettled', () => {
    env.overview = { themes: [], people: [], places: [], firstDayKey: null }; env.threads = null
    expect(all(mount().tree, 'EcosState')).toHaveLength(0)
  })
  it('counts the one daily impression, and only it, when deciding the screen is empty', () => {
    env.overview = { themes: [], people: [], places: [], firstDayKey: null }
    env.pick = { key: 'pick' } as Models.AwarenessImpression
    const { tree } = mount()
    expect(all(tree, 'EcosState')).toHaveLength(0)
    expect(all(tree, 'ThemesSlot')).toHaveLength(1)
  })
  it('uses the first-day state internally without displaying a count', () => {
    const { tree } = mount()
    expect(host(tree, 'ThemesSlot').props.firstDay).toBe(true)
    expect(JSON.stringify(tree.toJSON())).not.toMatch(/ClosingCount|progress|streak|entryCount/)
  })
  it('hands box 1 the view and the care state', () => {
    env.view = { enabled: true } as Models.AwarenessView
    const { tree } = mount()
    expect(host(tree, 'NoticedBox').props.view).toBe(env.view)
    expect(host(tree, 'NoticedBox').props.supportActive).toBe(false)
    act(() => tree.update(createElement(EcosView, { ...props(), supportActive: true })))
    expect(host(tree, 'NoticedBox').props.supportActive).toBe(true)
  })
  it('hands the sky slot whether a pattern is present and both doors', () => {
    env.patterns = [pattern]
    const { tree, callbacks } = mount()
    const slot = host(tree, 'SkySlot')
    expect(slot.props.patternPresent).toBe(true)
    slot.props.onOpenSky(); slot.props.onOpenAstrologySettings()
    expect(callbacks.onOpenSky).toHaveBeenCalledOnce(); expect(callbacks.onOpenAstrologySettings).toHaveBeenCalledOnce()
  })
  it('Given the person can open You, should seat the avatar beside the title with the You label', () => {
    const { tree } = mount({ ...props(), onOpenYou: vi.fn(), userName: 'Mara' })
    const avatar = all(tree, 'AvatarButton')[0]!

    expect(avatar.props).toMatchObject({ name: 'Mara', accessibilityLabel: 'you.avatar.a11y' })
  })
  it('Given no way to open You, should draw no avatar', () => {
    expect(all(mount().tree, 'AvatarButton')).toHaveLength(0)
  })
  it('hands the still-open box the screen activity so a covered Echoes cancels a pending let-go', () => {
    const { tree } = mount()
    expect(host(tree, 'StillOpenBox').props.active).toBe(true)
    act(() => tree.update(createElement(EcosView, { ...props(), active: false })))
    expect(host(tree, 'StillOpenBox').props.active).toBe(false)
  })
  it('passes every navigation callback without a navigation hook', () => {
    const { tree, callbacks } = mount()
    expect(host(tree, 'ThemesSlot').props.onOpenLabel).toBe(callbacks.onOpenLabel)
    expect(host(tree, 'LetterBox').props.onOpen).toBe(callbacks.onOpenLetter)
    expect(host(tree, 'StillOpenBox').props.onResume).toBe(callbacks.onResumeThread)
  })
  it('preserves its scroll surface across an overlaid page', () => {
    const callbacks = props(); const { tree } = mount(callbacks)
    const scroll = host(tree, 'ScrollView')
    act(() => tree.update(createElement(EcosView, callbacks)))
    expect(host(tree, 'ScrollView')).toBe(scroll)
    expect(scroll.props.onScroll).toBe(env.onScroll)
  })
  it('never requests or generates the horoscope', () => {
    env.weekly = letter
    mount()
    expect(env.horoscopeHook).not.toHaveBeenCalled()
    expect(env.apiGet).not.toHaveBeenCalled(); expect(env.apiPost).not.toHaveBeenCalled()
    const read = (path: string) => readFileSync(resolve(__dirname, path), 'utf8')
    const sources = [
      './Ecos.view.tsx', '../echoes/sky-slot/sky-slot.tsx', '../echoes/sky-box/sky-box.tsx', '../echoes/sky-door/sky-door.tsx',
      '../echoes/sky-door/hooks/use-cached-horoscope-title.ts', '../echoes/sky-door/horoscope-door-row/horoscope-door-row.tsx',
    ].map(read).join('\n')
    expect(sources).not.toMatch(/use-weekly-horoscope|use-top-slot|apiClient|buildWeeklyDigest|getNatalChartFromBirthData/)
  })
})
