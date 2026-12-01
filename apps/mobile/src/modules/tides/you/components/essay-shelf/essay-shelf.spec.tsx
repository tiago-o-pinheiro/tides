import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { type Models } from '@tides/models'
import { spacing } from '@tides/styleguide'

const mocks = vi.hoisted(() => ({
  essays: [] as unknown[],
  states: [] as unknown[],
  cards: { plate: null, kept: [], keptFull: false, isReady: true } as {
    plate: unknown
    kept: unknown[]
    keptFull: boolean
    isReady: boolean
  },
  useEssayCards: vi.fn(),
  actions: {
    keep: vi.fn(),
    unkeep: vi.fn(),
    decline: vi.fn(),
    restore: vi.fn(),
  },
}))

vi.mock('react-native', () => {
  const primitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: ReactNode }).children)
  return { View: primitive('View'), StyleSheet: { create: (styles: unknown) => styles } }
})

vi.mock('react-native-reanimated', () => {
  const primitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: ReactNode }).children)
  const transition = () => transition
  transition.duration = transition
  transition.easing = transition
  return {
    default: { View: primitive('AnimatedView') },
    LayoutAnimationConfig: primitive('LayoutAnimationConfig'),
    FadeIn: transition,
    FadeOut: transition,
    LinearTransition: transition,
    Easing: { bezier: () => (progress: number) => progress },
  }
})

vi.mock('@tides/ui', () => {
  const primitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: ReactNode }).children)
  return {
    SectionHeader: primitive('SectionHeader'),
    PlateGroup: primitive('PlateGroup'),
    PlateRow: (props: Record<string, unknown>) =>
      createElement('PlateRow', props, props.leading as ReactNode, props.trailing as ReactNode),
    ChromeGlyph: primitive('ChromeGlyph'),
    RowChevron: primitive('RowChevron'),
  }
})
vi.mock('@tides/ui/theme', () => ({
  byScheme: (build: (colors: unknown) => unknown) => () => build({ surface: { chip: 'chip' } }),
  useTheme: () => ({ scheme: 'dark', colors: { text: { secondary: 'secondary' } } }),
}))

vi.mock('../../../../../common/hooks/use-reduce-motion', () => ({ useReduceMotion: () => false }))
vi.mock('../../../../language', () => ({
  useTranslate: () => (id: string, replace?: Record<string, string>) =>
    replace?.count === undefined ? id : `${id}:${replace.count}`,
}))
vi.mock('../../hooks/use-essays', () => ({
  useEssays: () => ({ essays: mocks.essays, isResolved: true }),
}))
vi.mock('../../hooks/use-essay-states', () => ({
  useEssayStates: () => ({ states: mocks.states, isResolved: true }),
}))
vi.mock('../../hooks/use-essay-cards', () => ({
  useEssayCards: (safetyActive: boolean) => {
    mocks.useEssayCards(safetyActive)
    return mocks.cards
  },
}))
vi.mock('../../hooks/use-essay-actions', () => ({ useEssayActions: () => mocks.actions }))
vi.mock('./essay-decline-line', () => ({
  EssayDeclineLine: (props: Record<string, unknown>) => createElement('EssayDeclineLine', props),
}))
vi.mock('../essay-sheet', () => ({
  EssaySheet: (props: Record<string, unknown>) => createElement('EssaySheet', props),
}))

import { EssayShelf } from './essay-shelf'

const words = (count: number): string => Array.from({ length: count }, () => 'word').join(' ')

const essay = (id: string, body = `Opening of ${id}.\n\nThe rest.`): Models.Essay => ({
  id,
  tags: ['general'],
  title: `Title ${id}`,
  body,
})

const PLATE = essay('plate')
const KEPT_ONE = essay('kept-one')
const KEPT_TWO = essay('kept-two', words(600))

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

const mount = (safetyActive = false) => {
  let tree: TestRenderer.ReactTestRenderer | null = null
  const element = () => createElement(EssayShelf, { safetyActive })
  act(() => {
    tree = TestRenderer.create(element())
  })
  const rendered = tree as unknown as TestRenderer.ReactTestRenderer
  return {
    rendered,
    rerender: () => act(() => rendered.update(element())),
    all: (type: string) => rendered.root.findAllByType(type as never),
    one: (type: string) => rendered.root.findByType(type as never),
    order: () =>
      rendered.root
        .findAll((node) => ['PlateRow', 'EssayDeclineLine'].includes(String(node.type)))
        .map((node) => String(node.type)),
    rowLabels: () => rendered.root.findAllByType('PlateRow' as never).map((row) => row.props.label),
  }
}

describe('[EssayShelf]', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.essays = [PLATE, KEPT_ONE, KEPT_TWO]
    mocks.states = []
    mocks.cards = { plate: PLATE, kept: [], keptFull: false, isReady: true }
  })

  it('Given no essay is served, should draw no block at all', () => {
    mocks.essays = []
    mocks.cards = { plate: null, kept: [], keptFull: false, isReady: false }

    const shelf = mount()

    expect(shelf.all('View')).toHaveLength(0)
    expect(shelf.all('SectionHeader')).toHaveLength(0)
  })

  it('Given nothing to offer this week and nothing kept, should draw no block and no gap', () => {
    mocks.cards = { plate: null, kept: [], keptFull: false, isReady: true }

    expect(mount().all('View')).toHaveLength(0)
  })

  it('Given a block, should seat its rows one step under the header and leave the interval below to the page', () => {
    const style = flatten(mount().one('View').props.style)

    expect(style.gap).toBe(spacing[3])
    expect(style.marginBottom).toBeUndefined()
  })

  it('Given a block, should title it with the essays section header', () => {
    expect(mount().one('SectionHeader').props.title).toBe('you.section.essays.title')
  })

  it('Given a suggestion, should draw one row with the letter tile, the title, the minutes and the open mark', () => {
    const shelf = mount()
    const row = shelf.one('PlateRow').props

    expect(row.label).toBe('Title plate')
    expect(row.sub).toBe('you.essay.minutes.one')
    expect(shelf.one('ChromeGlyph').props.name).toBe('letter')
    expect(shelf.all('RowChevron')).toHaveLength(1)
  })

  it('Given a suggestion and two kept, should read the plate first and the kept rows after it, in kept order, in one group', () => {
    mocks.cards = { plate: PLATE, kept: [KEPT_ONE, KEPT_TWO], keptFull: true, isReady: true }

    const shelf = mount()

    expect(shelf.all('PlateGroup')).toHaveLength(1)
    expect(shelf.rowLabels()).toEqual(['Title plate', 'Title kept-one', 'Title kept-two'])
  })

  it('Given a kept essay, should add the kept word after the minutes', () => {
    mocks.cards = { plate: null, kept: [KEPT_ONE, KEPT_TWO], keptFull: false, isReady: true }

    const subs = mount()
      .all('PlateRow')
      .map((row) => row.props.sub)

    expect(subs).toEqual([
      'you.essay.minutes.one · you.essay.kept',
      'you.essay.minutes:3 · you.essay.kept',
    ])
  })

  it('Given a safety flag, should still pass it to the essay cards', () => {
    mount(true)

    expect(mocks.useEssayCards).toHaveBeenCalledWith(true)
  })

  it('Given a safety flag, should never draw a support offer from here', () => {
    expect(mount(true).rendered.root.findAll((node) => String(node.type) === 'SupportOffer')).toHaveLength(0)
  })

  it('Given the plate is pressed, should open that essay in the sheet', () => {
    const shelf = mount()
    expect(shelf.all('EssaySheet')).toHaveLength(0)

    act(() => shelf.all('PlateRow')[0]?.props.onPress())

    expect(shelf.one('EssaySheet').props.essay).toBe(PLATE)
    expect(shelf.one('EssaySheet').props.visible).toBe(true)
    expect(shelf.one('EssaySheet').props.isKept).toBe(false)
  })

  it('Given a kept row is pressed, should open the sheet on a kept essay', () => {
    mocks.cards = { plate: null, kept: [KEPT_ONE], keptFull: false, isReady: true }
    mocks.states = [{ essayId: 'kept-one', pinnedAt: '2026-09-01T10:00:00.000Z', dismissedAt: null, releasedAt: null }]
    const shelf = mount()

    act(() => shelf.all('PlateRow')[0]?.props.onPress())

    expect(shelf.one('EssaySheet').props.essay).toBe(KEPT_ONE)
    expect(shelf.one('EssaySheet').props.isKept).toBe(true)
  })

  it('Given a full shelf, should tell the sheet so', () => {
    mocks.cards = { plate: PLATE, kept: [KEPT_ONE, KEPT_TWO], keptFull: true, isReady: true }
    const shelf = mount()

    act(() => shelf.all('PlateRow')[0]?.props.onPress())

    expect(shelf.one('EssaySheet').props.keptFull).toBe(true)
  })

  it('Given the sheet’s foot words, should keep and stop keeping the open essay and nothing else', () => {
    const shelf = mount()
    act(() => shelf.all('PlateRow')[0]?.props.onPress())

    shelf.one('EssaySheet').props.onKeep()
    shelf.one('EssaySheet').props.onUnkeep()

    expect(mocks.actions.keep).toHaveBeenCalledExactlyOnceWith('plate')
    expect(mocks.actions.unkeep).toHaveBeenCalledExactlyOnceWith('plate')
    expect(mocks.actions.decline).not.toHaveBeenCalled()
    expect(shelf.one('EssaySheet').props.visible).toBe(true)
  })

  describe('Not for me', () => {
    const declineFromTheSheet = () => {
      mocks.actions.decline.mockImplementation(async (essayId: string) => {
        mocks.states = [
          { essayId, pinnedAt: null, dismissedAt: '2026-10-07T10:00:00.000Z', releasedAt: null },
        ]
        mocks.cards = { plate: null, kept: [KEPT_ONE], keptFull: false, isReady: true }
      })
      mocks.cards = { plate: PLATE, kept: [KEPT_ONE], keptFull: false, isReady: true }
      const shelf = mount()
      act(() => shelf.all('PlateRow')[0]?.props.onPress())
      act(() => shelf.one('EssaySheet').props.onDecline())
      return shelf
    }

    it('Given Not for me, should close the sheet and write the decline once', () => {
      const shelf = declineFromTheSheet()

      expect(mocks.actions.decline).toHaveBeenCalledExactlyOnceWith('plate')
      expect(shelf.one('EssaySheet').props.visible).toBe(false)
    })

    it('Given Not for me, should stand the undo line where the plate stood, above the kept rows', () => {
      const shelf = declineFromTheSheet()

      expect(shelf.order()).toEqual(['EssayDeclineLine', 'PlateRow'])
      expect(shelf.rowLabels()).toEqual(['Title kept-one'])
    })

    it('Given Bring it back, should restore that essay and take the line away', () => {
      mocks.actions.restore.mockImplementation(async () => {
        mocks.states = []
        mocks.cards = { plate: PLATE, kept: [KEPT_ONE], keptFull: false, isReady: true }
      })
      const shelf = declineFromTheSheet()

      act(() => shelf.one('EssayDeclineLine').props.onRestore())

      expect(mocks.actions.restore).toHaveBeenCalledExactlyOnceWith('plate')
      expect(shelf.order()).toEqual(['PlateRow', 'PlateRow'])
    })

    it('Given the hold runs out, should drop the line and leave the slot empty rather than fill it', () => {
      const shelf = declineFromTheSheet()

      act(() => shelf.one('EssayDeclineLine').props.onExpire())

      expect(shelf.order()).toEqual(['PlateRow'])
      expect(mocks.actions.restore).not.toHaveBeenCalled()
    })

    it('Given the decline did not save and was rolled back, should show the plate again, not a stale line', () => {
      const shelf = declineFromTheSheet()
      mocks.states = []
      mocks.cards = { plate: PLATE, kept: [KEPT_ONE], keptFull: false, isReady: true }

      shelf.rerender()

      expect(shelf.order()).toEqual(['PlateRow', 'PlateRow'])
    })

    it('Given the undo line alone, should keep the section header over it', () => {
      mocks.actions.decline.mockImplementation(async (essayId: string) => {
        mocks.states = [
          { essayId, pinnedAt: null, dismissedAt: '2026-10-07T10:00:00.000Z', releasedAt: null },
        ]
        mocks.cards = { plate: null, kept: [], keptFull: false, isReady: true }
      })
      const shelf = mount()
      act(() => shelf.all('PlateRow')[0]?.props.onPress())
      act(() => shelf.one('EssaySheet').props.onDecline())

      expect(shelf.all('SectionHeader')).toHaveLength(1)
      expect(shelf.order()).toEqual(['EssayDeclineLine'])
    })

    it('Given the undo line runs out with nothing left, should let the header go with it', () => {
      mocks.actions.decline.mockImplementation(async (essayId: string) => {
        mocks.states = [
          { essayId, pinnedAt: null, dismissedAt: '2026-10-07T10:00:00.000Z', releasedAt: null },
        ]
        mocks.cards = { plate: null, kept: [], keptFull: false, isReady: true }
      })
      const shelf = mount()
      act(() => shelf.all('PlateRow')[0]?.props.onPress())
      act(() => shelf.one('EssaySheet').props.onDecline())
      act(() => shelf.one('EssayDeclineLine').props.onExpire())

      expect(shelf.all('SectionHeader')).toHaveLength(0)
    })
  })

  it('Given the cards come from the device on first paint, should not animate them in', () => {
    const shelf = mount()

    expect(shelf.one('LayoutAnimationConfig').props.skipEntering).toBe(true)
  })

  it('Given the cards arrive after first paint, should let them fade in once', () => {
    mocks.cards = { plate: null, kept: [], keptFull: false, isReady: false }
    const shelf = mount()
    mocks.cards = { plate: PLATE, kept: [], keptFull: false, isReady: true }
    shelf.rerender()

    expect(shelf.one('LayoutAnimationConfig').props.skipEntering).toBe(false)
    expect(shelf.all('PlateRow')).toHaveLength(1)
  })
})
