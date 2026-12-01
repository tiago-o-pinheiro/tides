import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { type Models } from '@tides/models'
import { sizes, spacing } from '@tides/styleguide'

const baseUser = {
  id: 'user-1',
  isPremium: false,
  trialEndsAt: null,
  name: 'Marta',
  email: 'marta@example.com',
  astrologyEnabled: true,
  birthDate: '1989-07-03',
  birthTime: '04:15',
  birthPlace: 'Braga, Portugal',
  birthPlaceLat: 41.55,
  birthPlaceLng: -8.42,
} as unknown as Models.User

const mocks = vi.hoisted(() => ({
  useNatalContent: vi.fn<(user: Models.User | null) => void>(),
  user: null as Models.User | null,
  carried: true,
  essaysOn: true,
  insetTop: 0,
  onBack: vi.fn(),
  onOpenNatalSky: vi.fn(),
  onOpenAwareness: vi.fn(),
  awarenessView: null as Models.AwarenessView | null,
  affectEntries: [] as unknown[],
  hasField: true,
  hasError: false,
  isLoading: false,
  journeyEntries: null as unknown[] | null,
  readNatalWheel: vi.fn((_chart: unknown) => ({
    ascendant: 12,
    midheaven: 300,
    bodies: ['sun'],
  })),
}))

vi.mock('react-native', () => {
  const primitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: ReactNode }).children)
  return {
    View: primitive('View'),
    Text: primitive('Text'),
    ScrollView: primitive('ScrollView'),
    StyleSheet: { create: (styles: unknown) => styles },
    Platform: { OS: 'ios', Version: 18, select: (spec: Record<string, unknown>) => spec.ios },
  }
})

vi.mock('react-native-reanimated', () => ({
  useSharedValue: (value: number) => ({ value }),
  Easing: {
    bezier: () => (progress: number) => progress,
    out: (fn: unknown) => fn,
    inOut: (fn: unknown) => fn,
    linear: (progress: number) => progress,
    cubic: (progress: number) => progress,
  },
}))

vi.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: mocks.insetTop, bottom: 0, left: 0, right: 0 }),
}))

vi.mock('../../../../common/components', () => ({
  AtmosphereBackground: (props: { children?: unknown }) => props.children ?? null,}))

vi.mock('@tides/ui/hooks/use-platform-feature', () => ({
  usePlatformFeature: (feature: string) =>
    feature === 'essays' ? mocks.essaysOn : feature === 'astrology' ? mocks.carried : false,
}))

vi.mock('@tides/ui', () => ({
  Button: (props: Record<string, unknown>) => createElement('Button', props),
  IconButton: (props: Record<string, unknown>) => createElement('IconButton', props),
  ScrollEdgeMask: (props: Record<string, unknown>) =>
    createElement('ScrollEdgeMask', props, (props as { children?: ReactNode }).children),
  Plate: (props: Record<string, unknown>) =>
    createElement('Plate', props, (props as { children?: ReactNode }).children),
  EmptyState: (props: Record<string, unknown>) => createElement('EmptyState', props),
  SectionHeader: (props: Record<string, unknown>) => createElement('SectionHeader', props),
}))

vi.mock('../../../../common/hooks/use-now-band', async () => {
  const { bandOfHour } = await import('../../../../common/lib/image-cell')
  return { useNowBand: () => bandOfHour(new Date().getHours()) }
})

vi.mock('../../components/support-offer', () => ({
  SupportOffer: (props: Record<string, unknown>) => createElement('SupportOffer', props),
}))
vi.mock('../components/essay-shelf', () => ({
  EssayShelf: (props: Record<string, unknown>) => createElement('EssayShelf', props),
}))
vi.mock('../components/you-header-card', () => ({
  YouHeaderCard: (props: Record<string, unknown>) => createElement('YouHeaderCard', props),
}))
vi.mock('../components/word-bars', () => ({
  WordBars: (props: Record<string, unknown>) => createElement('WordBars', props),
}))
vi.mock('../components/noticed-card', () => ({
  NoticedCard: (props: Record<string, unknown>) => createElement('NoticedCard', props),
}))
vi.mock('../components/awareness-invite', () => ({
  AwarenessInvite: (props: Record<string, unknown>) => createElement('AwarenessInvite', props),
}))
vi.mock('../components/natal-row', () => ({
  NatalRow: (props: Record<string, unknown>) => createElement('NatalRow', props),
}))
vi.mock('../components/natal-wheel', () => ({
  readNatalWheel: (chart: unknown) => mocks.readNatalWheel(chart as never),
}))
vi.mock('../../awareness/hooks/use-awareness-view', () => ({
  useAwarenessView: () => ({ view: mocks.awarenessView, localDay: '2026-10-18' }),
}))
vi.mock('../hooks/use-affect-field', () => ({
  useAffectField: () => ({
    entries: mocks.affectEntries,
    hasField: mocks.hasField,
    hasError: mocks.hasError,
    isLoading: mocks.isLoading,
  }),
}))
vi.mock('../../../../core/services/cache', () => ({
  journeyCache: { read: () => mocks.journeyEntries },
}))
vi.mock('../../../language', () => ({ useTranslate: () => (id: string) => id }))
vi.mock('../hooks/use-natal-content', () => ({
  useNatalContent: (user: Models.User | null) => {
    mocks.useNatalContent(user)
    if (user === null) return { state: 'no-birth-data' }
    return {
      state: 'content',
      chart: { chartIntegrity: 'ok' },
      content: { kind: 'ready', scene: 'A quiet sky.', oneliners: [], movements: [] },
    }
  },
}))
vi.mock('../../../../core/services/auth', () => ({
  useAuth: () => ({ user: mocks.user }),
}))

import { entryImageCell } from '../../lib/entry-image-cell'
import { YouView } from './You.view'

const render = (extra: Record<string, unknown> = {}) => {
  let tree: TestRenderer.ReactTestRenderer | null = null
  act(() => {
    tree = TestRenderer.create(
      createElement(YouView, {
        onBack: mocks.onBack,
        onOpenSettings: () => {},
        onOpenNatalSky: mocks.onOpenNatalSky,
        onOpenAwareness: mocks.onOpenAwareness,
        ...extra,
      }),
    )
  })
  if (!tree) throw new Error('YouView did not render')
  return tree as TestRenderer.ReactTestRenderer
}

const flatten = (style: unknown): Record<string, unknown> => {
  if (Array.isArray(style)) {
    return style.reduce<Record<string, unknown>>(
      (merged, entry) => ({ ...merged, ...flatten(entry) }),
      {},
    )
  }
  if (style === null || typeof style !== 'object') return {}
  return style as Record<string, unknown>
}

const presentTypes = (tree: TestRenderer.ReactTestRenderer, types: readonly string[]) =>
  tree.root
    .findAll((node) => typeof node.type === 'string' && types.includes(node.type))
    .map((node) => node.type)

const has = (tree: TestRenderer.ReactTestRenderer, type: string): boolean =>
  tree.root.findAllByType(type as never).length > 0

const invitableOf = (tree: TestRenderer.ReactTestRenderer): boolean =>
  tree.root.findAllByType('AwarenessInvite' as never).some((node) => node.props.invitable === true)

const headerCellOf = (tree: TestRenderer.ReactTestRenderer) =>
  tree.root.findByType('YouHeaderCard' as never).props.cell

const ENABLED_VIEW: Models.AwarenessView = {
  impressions: [],
  setAside: [],
  echoes: null,
  enabled: true,
  consent: 'granted',
  offerable: true,
}

const BLOCKS = [
  'YouHeaderCard',
  'SupportOffer',
  'EmptyState',
  'WordBars',
  'NoticedCard',
  'AwarenessInvite',
  'EssayShelf',
  'NatalRow',
] as const

describe('[YouView]', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  beforeEach(() => {
    vi.clearAllMocks()
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(2026, 10, 4, 15, 0))
    mocks.hasField = true
    mocks.hasError = false
    mocks.isLoading = false
    mocks.user = baseUser
    mocks.carried = true
    mocks.essaysOn = true
    mocks.insetTop = 0
    mocks.awarenessView = null
    mocks.affectEntries = [{ id: 'a', moodSlot: 3, capturedAt: '2026-11-03T09:00:00' }]
    mocks.journeyEntries = null
  })

  describe('the page frame', () => {
    it('Given the chrome holds a way back and a way to settings, should put both on the canvas, never on an image', () => {
      const buttons = render().root.findAllByType('IconButton' as never)

      expect(buttons.map((node) => node.props.accessibilityLabel)).toEqual([
        'you.settings.action.back',
        'you.settings.title',
      ])
      expect(buttons.map((node) => node.props.onImage)).toEqual([undefined, undefined])
      expect(buttons.map((node) => node.props.floating)).toEqual([true, true])
    })

    it('Given the chrome row, should float over the scroll view at the top inset so content scrolls under the discs', () => {
      mocks.insetTop = 59
      const tree = render()
      const views = tree.root.findAllByType('View' as never)
      const floating = views.find((node) => flatten(node.props.style).position === 'absolute')
      const row = views.find((node) => flatten(node.props.style).justifyContent === 'space-between')

      expect(flatten(floating?.props.style)).toMatchObject({ top: 0, paddingTop: 59 })
      expect(floating?.props.pointerEvents).toBe('box-none')
      expect(flatten(row?.props.style).height).toBe(sizes.composer.topBar)
    })

    it('Given the page has no cover, should rest the scroll mask at zero in every scheme', () => {
      mocks.insetTop = 59

      expect(render().root.findByType('ScrollEdgeMask' as never).props).toMatchObject({
        fadeStart: 55,
        fadeEnd: 107,
        restUntil: 0,
        everyScheme: true,
      })
    })

    it('Given a 59 pt inset, should start the content one step below the chrome row', () => {
      mocks.insetTop = 59
      const content = flatten(render().root.findByType('ScrollView' as never).props.contentContainerStyle)

      expect(content.paddingTop).toBe(59 + sizes.composer.topBar + spacing[4])
    })

    it('Given the page has no cover, should draw no cover and own no status bar', () => {
      const tree = render()

      expect(tree.root.findAll((node) => node.props.ownsStatusBar !== undefined)).toHaveLength(0)
      expect(has(tree, 'CellCover')).toBe(false)
    })
  })

  describe('the header card', () => {
    it('Given an account with a name, should hand the card the name', () => {
      expect(render().root.findByType('YouHeaderCard' as never).props.name).toBe('Marta')
    })

    it('Given an account with no name, should hand the card an empty name for its fallback', () => {
      mocks.user = { ...baseUser, name: '' } as unknown as Models.User

      expect(render().root.findByType('YouHeaderCard' as never).props.name).toBe('')
    })

    it('Given the field is loading with nothing cached, should hand the card no cell and the loading flag', () => {
      mocks.isLoading = true
      mocks.hasField = false

      const props = render().root.findByType('YouHeaderCard' as never).props

      expect(props.cell).toBeNull()
      expect(props.isLoading).toBe(true)
    })

    it('Given the field failed with nothing cached, should hand the card the no-word cell for now', () => {
      mocks.hasField = false
      mocks.hasError = true
      mocks.affectEntries = []

      expect(headerCellOf(render())).toEqual({ band: 'tarde', word: 'sinpalabra' })
    })

    it('Given the field painted with no slotted entry, should hand the card the no-word cell', () => {
      mocks.affectEntries = [{ id: 'a', moodSlot: null, capturedAt: '2026-11-03T09:00:00' }]

      expect(headerCellOf(render())).toEqual({ band: 'tarde', word: 'sinpalabra' })
    })

    it('Given fewer than three days with a word, should draw the no-word cell the page never contradicts', () => {
      mocks.affectEntries = [
        { id: 'a', moodSlot: 3, capturedAt: '2026-11-03T09:00:00' },
        { id: 'b', moodSlot: 3, capturedAt: '2026-11-02T09:00:00' },
      ]

      expect(headerCellOf(render()).word).toBe('sinpalabra')
    })

    it('Given entries across 30 days, should draw the most-chosen word of the window, a tie going to the latest', () => {
      mocks.affectEntries = [
        { id: 'a', moodSlot: 3, capturedAt: '2026-11-03T09:00:00' },
        { id: 'b', moodSlot: 0, capturedAt: '2026-11-02T09:00:00' },
        { id: 'c', moodSlot: 0, capturedAt: '2026-10-30T09:00:00' },
        { id: 'd', moodSlot: 4, capturedAt: '2026-08-01T09:00:00' },
        { id: 'e', moodSlot: 4, capturedAt: '2026-08-02T09:00:00' },
        { id: 'f', moodSlot: 4, capturedAt: '2026-08-03T09:00:00' },
      ]

      expect(headerCellOf(render()).word).toBe('radiante')
    })

    it.each([0, 1, 2, 3, 4])('Given the most-chosen slot is %i, should draw the cell an entry of that slot draws', (moodSlot) => {
      mocks.affectEntries = [
        { id: 'a', moodSlot, capturedAt: '2026-11-03T09:00:00' },
        { id: 'b', moodSlot, capturedAt: '2026-11-02T09:00:00' },
        { id: 'c', moodSlot, capturedAt: '2026-11-01T09:00:00' },
      ]
      const entry = { capturedAt: new Date().toISOString(), moodSlot, descriptor: '' }

      expect(headerCellOf(render())).toEqual(entryImageCell(entry, []))
    })
  })

  describe('the order of the blocks', () => {
    it('Given everything is on, should stack header, support, noticed, words, essays, natal', () => {
      mocks.awarenessView = ENABLED_VIEW

      const tree = render({ supportActive: true, onOpenSupport: () => {} })

      expect(presentTypes(tree, BLOCKS)).toEqual([
        'YouHeaderCard',
        'SupportOffer',
        'NoticedCard',
        'WordBars',
        'EssayShelf',
        'NatalRow',
      ])
    })

    it('Given a support state, should hand the offer the flush inset and no invitation', () => {
      mocks.awarenessView = { ...ENABLED_VIEW, enabled: false }
      mocks.user = { ...baseUser, awarenessOfferable: true, awarenessConsent: 'never-chosen' } as unknown as Models.User
      const tree = render({ supportActive: true, onOpenSupport: () => {} })

      expect(tree.root.findByType('SupportOffer' as never).props.inset).toBe('flush')
      expect(invitableOf(tree)).toBe(false)
    })

    it('Given a support state and a way to support, should show the offer under the header with essays off', () => {
      mocks.essaysOn = false
      const onOpenSupport = vi.fn()

      const tree = render({ supportActive: true, onOpenSupport })

      expect(presentTypes(tree, BLOCKS).slice(0, 2)).toEqual(['YouHeaderCard', 'SupportOffer'])
      expect(tree.root.findByType('SupportOffer' as never).props.onPress).toBe(onOpenSupport)
      expect(has(tree, 'EssayShelf')).toBe(false)
    })

    it('Given support is active but no way to support, should show no offer', () => {
      expect(has(render({ supportActive: true }), 'SupportOffer')).toBe(false)
    })

    it('Given a safety signal, should hand it to the shelf untouched and no support callback', () => {
      const props = render({ supportActive: true, onOpenSupport: () => {} }).root.findByType('EssayShelf' as never).props

      expect(props.safetyActive).toBe(true)
      expect(props.onOpenSupport).toBeUndefined()
    })

    it('Given essays are not on this platform, should hand the page no shelf at all', () => {
      mocks.essaysOn = false

      expect(has(render(), 'EssayShelf')).toBe(false)
    })

    it('Given the questions offer left Tú, should never compose it', () => {
      const tree = render()

      expect(has(tree, 'QuestionsOffer')).toBe(false)
      expect(tree.root.findAll((node) => node.props.onOpenQuestions !== undefined)).toHaveLength(0)
    })
  })

  describe('the natal row', () => {
    it('Given the layer is on, should end the page with a natal row that opens the birth sky', () => {
      const tree = render()
      const row = tree.root.findByType('NatalRow' as never)

      expect(presentTypes(tree, BLOCKS).at(-1)).toBe('NatalRow')
      row.props.onPress()
      expect(mocks.onOpenNatalSky).toHaveBeenCalledTimes(1)
      expect(row.props.model).toEqual({ ascendant: 12, midheaven: 300, bodies: ['sun'] })
    })

    it('Given the layer is off, should show no natal row and compute no chart', () => {
      mocks.user = { ...baseUser, astrologyEnabled: false }

      const tree = render()

      expect(has(tree, 'NatalRow')).toBe(false)
      expect(mocks.useNatalContent).toHaveBeenCalledWith(null)
    })

    it('Given a platform without astrology and a server layer-on account, should show no row and change no other block', () => {
      mocks.carried = false

      const tree = render()

      expect(has(tree, 'NatalRow')).toBe(false)
      expect(presentTypes(tree, BLOCKS)).toEqual(['YouHeaderCard', 'AwarenessInvite', 'WordBars', 'EssayShelf'])
      expect(mocks.useNatalContent).not.toHaveBeenCalledWith(baseUser)
    })
  })

  describe('the words block', () => {
    it('Given entries, should hand the bars the day counts and the distinct days with a word', () => {
      mocks.affectEntries = [
        { id: 'a', moodSlot: 1, capturedAt: '2026-11-03T09:00:00' },
        { id: 'b', moodSlot: 4, capturedAt: '2026-11-03T20:00:00' },
        { id: 'c', moodSlot: 1, capturedAt: '2026-11-02T09:00:00' },
      ]

      const props = render().root.findByType('WordBars' as never).props

      expect(props.totalDays).toBe(2)
      expect(props.rows.map((row: { slot: number; days: number }) => [row.slot, row.days])).toEqual([
        [1, 2],
        [4, 1],
      ])
      expect(props.state).toBe('ready')
    })

    it('Given the field failed with nothing cached, should hand the bars the unavailable state', () => {
      mocks.hasField = false
      mocks.hasError = true
      mocks.affectEntries = []

      expect(render().root.findByType('WordBars' as never).props.state).toBe('unavailable')
    })

    it('Given the field is loading, should show neither bars nor the new-account card yet', () => {
      mocks.isLoading = true
      mocks.hasField = false
      mocks.affectEntries = []

      const tree = render()

      expect(has(tree, 'WordBars')).toBe(false)
      expect(has(tree, 'EmptyState')).toBe(false)
    })
  })

  describe('a new account', () => {
    beforeEach(() => {
      mocks.affectEntries = []
    })

    it('Given no entry anywhere, should show the new-account card in place of the words and the awareness block', () => {
      mocks.awarenessView = ENABLED_VIEW

      const tree = render()
      const card = tree.root.findByType('EmptyState' as never)

      expect(card.props).toMatchObject({ title: 'you.empty.title', body: 'you.empty.body' })
      expect(presentTypes(tree, BLOCKS)).toEqual(['YouHeaderCard', 'AwarenessInvite', 'EmptyState', 'EssayShelf', 'NatalRow'])
    })

    it('Given the card action is pressed, should go back to Today and open nothing else', () => {
      const action = render().root.findByType('EmptyState' as never).props.action as {
        props: { label: string; onPress: () => void }
      }

      expect(action.props.label).toBe('journey.empty.cta')
      action.props.onPress()
      expect(mocks.onBack).toHaveBeenCalledTimes(1)
    })

    it('Given the only check-in is in the Journey cache, should show the words block instead of the card', () => {
      mocks.journeyEntries = [{ id: 'a' }]

      const tree = render()

      expect(has(tree, 'EmptyState')).toBe(false)
      expect(has(tree, 'WordBars')).toBe(true)
    })
  })

  describe('the noticed block', () => {
    beforeEach(() => {
      mocks.awarenessView = ENABLED_VIEW
    })

    it('Given the view is enabled and one check-in exists, should show the noticed card and open the review from it', () => {
      const card = render().root.findByType('NoticedCard' as never)

      expect(card.props.view).toBe(ENABLED_VIEW)
      card.props.onOpenAwareness()
      expect(mocks.onOpenAwareness).toHaveBeenCalledTimes(1)
    })

    it('Given the view has not loaded, should show neither the card nor the invitation', () => {
      mocks.awarenessView = null

      const tree = render()

      expect(has(tree, 'NoticedCard')).toBe(false)
      expect(invitableOf(tree)).toBe(false)
    })

    it('Given the server switched the engine off and the account never chose, should show the invitation for this user', () => {
      mocks.awarenessView = { ...ENABLED_VIEW, enabled: false }
      mocks.user = { ...baseUser, awarenessOfferable: true, awarenessConsent: 'never-chosen' } as unknown as Models.User

      const tree = render()

      expect(has(tree, 'NoticedCard')).toBe(false)
      expect(tree.root.findByType('AwarenessInvite' as never).props).toMatchObject({ userId: 'user-1', invitable: true })
    })

    it('Given an offerable account that never chose before any consent field arrived, should show the invitation', () => {
      mocks.awarenessView = { ...ENABLED_VIEW, enabled: false }
      mocks.user = { ...baseUser, awarenessOfferable: true } as unknown as Models.User

      expect(invitableOf(render())).toBe(true)
    })

    it('Given the person withdrew, should show no invitation', () => {
      mocks.awarenessView = { ...ENABLED_VIEW, enabled: false }
      mocks.user = { ...baseUser, awarenessOfferable: true, awarenessConsent: 'withdrawn' } as unknown as Models.User

      expect(invitableOf(render())).toBe(false)
    })

    it('Given the account is not offerable, should show no invitation', () => {
      mocks.awarenessView = { ...ENABLED_VIEW, enabled: false }
      mocks.user = { ...baseUser, awarenessOfferable: false, awarenessConsent: 'never-chosen' } as unknown as Models.User

      expect(invitableOf(render())).toBe(false)
    })

    it('Given nothing has been checked in yet, should show neither the card nor the invitation', () => {
      mocks.affectEntries = []
      mocks.user = { ...baseUser, awarenessOfferable: true, awarenessConsent: 'never-chosen' } as unknown as Models.User

      const tree = render()

      expect(has(tree, 'NoticedCard')).toBe(false)
      expect(invitableOf(tree)).toBe(false)
    })
  })
})
