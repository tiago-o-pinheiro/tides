import { clearReplyDraft } from '../lib/reply-draft-store'
import { createElement, useState } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { HttpError } from '@tides/http-client'
import { type Models } from '@tides/models'
import { clearQueryStore, setQueryData } from '@tides/react-kit'

const mocks = vi.hoisted(() => ({ readingSettled: true, extrasLoading: false, fontScale: 1, back: null as (() => boolean) | null, get: vi.fn(), post: vi.fn(), show: vi.fn(), id: 0 }))
vi.mock('react-native', () => {
  const primitive = (name: string) => (props: Record<string, unknown>) => createElement(name, props, props.children as never)
  return {
    View: primitive('View'), useWindowDimensions: () => ({ fontScale: mocks.fontScale }), StyleSheet: { create: (value: unknown) => value, absoluteFill: {} }, Keyboard: { dismiss: () => {} },
    BackHandler: { addEventListener: (_event: string, handler: () => boolean) => { mocks.back = handler; return { remove: () => { mocks.back = null } } } },
  }
})
vi.mock('react-native-reanimated', () => {
  const chain = { duration: () => chain, easing: () => chain }
  return { default: { View: (props: Record<string, unknown>) => createElement('AnimatedView', props, props.children as never) }, Easing: { bezier: () => (value: number) => value }, FadeIn: chain, FadeOut: chain }
})
vi.mock('../../../../../common/hooks/use-reduce-motion', () => ({ useReduceMotion: () => false }))
vi.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 59, bottom: 34 }) }))
vi.mock('@tides/ui', () => ({ ScrollEdgeMask: (props: Record<string, unknown>) => createElement('ScrollEdgeMask', props, props.children as never) }))
vi.mock('../../../../language', () => ({ useTranslate: () => (key: string) => key }))
vi.mock('../../../../../core/services/auth', () => ({ apiClient: { get: mocks.get, post: mocks.post } }))
vi.mock('../../../../../core/services/outbox', () => ({ nextOutboxId: () => `reply:attempt:${++mocks.id}` }))
vi.mock('../../../../../common/components/haze-host', () => ({ useHaze: () => ({ show: mocks.show }) }))
vi.mock('../../../../../common/components/ambient-motion/hooks/use-app-active', () => ({ useAppActive: () => true }))
vi.mock('../../day-page', () => ({
  DayPage: (props: Record<string, unknown>) => createElement('DayPage', props),
}))
vi.mock('../../day-page/hooks/use-day-entry-state', () => ({
  useDayEntryState: ({ entryId }: { entryId: string }) =>
    entryId === 'gone'
      ? { entry: null, status: 'missing', retry: () => {} }
      : entryId === 'slow'
        ? { entry: null, status: 'loading', retry: () => {} }
      : entryId === 'broken'
        ? { entry: null, status: 'error', retry: () => {} }
        : { entry: { id: entryId, reflection: 'her words' }, status: 'ready' },
}))
vi.mock('./day-load-failed', () => ({ DayLoadFailed: (props: Record<string, unknown>) => createElement('DayLoadFailed', props) }))
vi.mock('./day-missing', () => ({ DayMissing: (props: Record<string, unknown>) => createElement('DayMissing', props) }))
vi.mock('../../day-page/hooks/use-day-reading', () => ({ useDayReading: () => ({ reading: { kind: 'reading', reading: { title: null, paragraphs: ['last paragraph'], question: 'question?' } }, settled: mocks.readingSettled }) }))
vi.mock('../../day-page/hooks/use-day-extras', async () => {
  const actual = await vi.importActual<typeof import('../../day-page/hooks/use-day-extras')>('../../day-page/hooks/use-day-extras')
  return { useDayExtras: (args: Parameters<typeof actual.useDayExtras>[0]) => ({ ...actual.useDayExtras(args), settled: !mocks.extrasLoading }) }
})
const FADE = vi.hoisted(() => ({ entering: { fade: 'in' }, phaseExiting: { fade: 'out' } }))
vi.mock('../composer-surface/hooks/use-surface-fade', () => ({ useSurfaceFade: () => FADE }))
vi.mock('../../day-page/night-slot', () => ({ NightSlot: (props: Record<string, unknown>) => createElement('NightSlot', props) }))
vi.mock('../../dream-page', () => ({ DreamPage: (props: Record<string, unknown>) => createElement('DreamPage', props) }))
vi.mock('../../dream-composer', () => ({ DreamComposer: (props: Record<string, unknown>) => createElement('DreamComposer', props) }))
vi.mock('../reply-face/reply-face', () => ({ ReplyFace: (props: Record<string, unknown>) => createElement('ReplyFace', props) }))
vi.mock('../../label-page', async () => {
  const { useLabelPage } = await import('../../label-page/hooks/use-label-page')
  return { LabelPage: (props: { labelId: string; onScroll: (event: unknown) => void }) => {
    const archive = useLabelPage(props.labelId)
    const [offset, setOffset] = useState(0)
    return createElement('LabelPage', { ...props, archive, offset, onScroll: (event: { nativeEvent: { contentOffset: { y: number } } }) => {
      setOffset(event.nativeEvent.contentOffset.y)
      props.onScroll(event)
    } })
  } }
})
vi.mock('../../page-back-pill', () => ({ PageBackPill: (props: Record<string, unknown>) => createElement('PageBackPill', props) }))
vi.mock('../../page-chrome-row', () => ({ PageChromeRow: (props: Record<string, unknown>) => createElement('PageChromeRow', props, props.children as never) }))
vi.mock('../../day-page/day-page-skeleton', () => ({ DayPageSkeleton: (props: Record<string, unknown>) => createElement('DayPageSkeleton', props) }))
vi.mock('../../../you/hooks/use-scroll-offset', () => ({ useScrollOffset: () => ({ scrollY: { value: 0 }, handleScroll: () => {} }) }))

vi.mock('../../../views/Sky.view', () => ({ SkyView: (props: Record<string, unknown>) => createElement('SkyView', props) }))
vi.mock('../../weekly-letter-page', () => ({ WeeklyLetterPage: (props: Record<string, unknown>) => createElement('WeeklyLetterPage', props) }))

import { DaySurface, DaySurfacePages } from './day-surface'
import { useDaySurfaceStack } from '../hooks/use-day-surface-stack'
import { dayKeyOfDate } from '../../../hooks/diary-day-key'

const BASE: Models.DayExtras = { labels: [], replies: [], thread: null, canReply: true, support: false }
let renderer!: TestRenderer.ReactTestRenderer
const render = (readOnly = false, origin: 'composer' | 'reopened' = 'reopened') => {
  const onClose = vi.fn()
  act(() => { renderer = TestRenderer.create(createElement(DaySurface, {
    entry: { id: 'e1', reflection: 'her words' } as Models.MoodEntry, origin,
    safetyConcern: false, onClose, open: true, openProgress: { value: 1 } as never, readOnly,
  })) })
  return onClose
}
const only = (type: string) => renderer.root.findByType(type as never)

beforeEach(() => {
  mocks.fontScale = 1
  mocks.readingSettled = true
  mocks.extrasLoading = false
  clearReplyDraft('e1')
  clearQueryStore()
  vi.clearAllMocks()
  mocks.get.mockImplementation(async (path: string) => path.startsWith('/labels/') ? { label: { kind: 'person', key: 'Marta' }, rows: [], nextCursor: null } : BASE)
  setQueryData(['day-extras', 'e1'], BASE)
})
afterEach(() => { act(() => renderer.unmount()) })

describe('[DaySurface]', () => {
  it('keeps the label page edge band fixed at any font scale', () => {
    mocks.fontScale = 2
    render()
    act(() => only('DayPage').props.onSeeLabel('l1'))
    expect(only('ScrollEdgeMask').props).toMatchObject({ fadeStart: 55, fadeEnd: 107 })
  })

  it('pushes a label under a floating pill that says Volver, reusing its header and scroll-edge mask', () => {
    render()
    act(() => only('DayPage').props.onSeeLabel('l1'))
    expect(only('PageBackPill').props.label).toBe('theme.page.back')
    expect(only('LabelPage').props).toMatchObject({ labelId: 'l1', withBackAction: false, topInset: 59 + 44 })
    expect(only('LabelPage').props.onScroll).toBeDefined()
    expect(only('ScrollEdgeMask').props).toMatchObject({ fadeStart: 55, fadeEnd: 107, everyScheme: true })
    act(() => only('PageBackPill').props.onPress())
    expect(only('DayPage').props.entry.id).toBe('e1')
  })

  it('opens a row as a reopened day and pops back to the label on Android back before closing', () => {
    const close = render()
    act(() => only('DayPage').props.onSeeLabel('l1'))
    act(() => only('LabelPage').props.onOpenDay('e2'))
    expect(only('DayPage').props).toMatchObject({ entry: { id: 'e2' }, origin: 'reopened' })
    act(() => { expect(mocks.back?.()).toBe(true) })
    expect(only('LabelPage').props.labelId).toBe('l1')
    expect(close).not.toHaveBeenCalled()
    act(() => { mocks.back?.() })
    expect(only('DayPage').props.entry.id).toBe('e1')
    act(() => { mocks.back?.() })
    expect(close).toHaveBeenCalledOnce()
  })

  it('retains loaded evidence, its next cursor and scroll offset under a day', async () => {
    mocks.get.mockImplementation(async (path: string) => {
      if (!path.startsWith('/labels/')) return BASE
      const cursor = new URL(`https://test.invalid${path}`).searchParams.get('cursor')
      return { label: { kind: 'person', key: 'Marta' }, rows: [{ moodEntryId: cursor ?? 'first' }], nextCursor: cursor === null ? 'older' : 'oldest' }
    })
    render()
    await act(async () => only('DayPage').props.onSeeLabel('l1'))
    await act(async () => only('LabelPage').props.archive.load())
    act(() => only('LabelPage').props.onScroll({ nativeEvent: { contentOffset: { y: 760 } } }))
    const label = only('LabelPage')
    expect(label.props.archive.rows.map((row: { moodEntryId: string }) => row.moodEntryId)).toEqual(['first', 'older'])
    act(() => label.props.onOpenDay('e2'))
    expect(only('LabelPage')).toBe(label)
    let covered = label.parent!
    while (covered.props.pointerEvents === undefined) covered = covered.parent!
    expect(covered.props).toMatchObject({ pointerEvents: 'none', accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants' })
    act(() => { mocks.back?.() })
    expect(only('LabelPage')).toBe(label)
    expect(label.props.offset).toBe(760)
    expect(label.props.archive.rows).toHaveLength(2)
    await act(async () => label.props.archive.load())
    const paths = mocks.get.mock.calls.map(([path]) => path as string).filter((path) => path.startsWith('/labels/'))
    expect(paths).toHaveLength(3)
    expect(paths[2]).toContain('cursor=oldest')
  })

  it('keeps separate mounted label pages and removes them when the account tree remounts', async () => {
    render()
    await act(async () => only('DayPage').props.onSeeLabel('l1'))
    act(() => only('LabelPage').props.onScroll({ nativeEvent: { contentOffset: { y: 760 } } }))
    act(() => only('LabelPage').props.onOpenDay('e2'))
    await act(async () => only('DayPage').props.onSeeLabel('l2'))
    const labels = renderer.root.findAllByType('LabelPage' as never)
    expect(labels.map((label) => label.props.labelId)).toEqual(['l1', 'l2'])
    expect(labels.map((label) => label.props.offset)).toEqual([760, 0])
    act(() => { mocks.back?.(); })
    act(() => { mocks.back?.(); })
    expect(only('LabelPage').props.offset).toBe(760)
    act(() => renderer.update(createElement(DaySurface, {
      key: 'another-account', entry: { id: 'foreign' } as Models.MoodEntry, origin: 'reopened',
      safetyConcern: false, onClose: vi.fn(), open: true, openProgress: { value: 1 } as never, readOnly: false,
    })))
    expect(renderer.root.findAllByType('LabelPage' as never)).toHaveLength(0)
    await act(async () => only('DayPage').props.onSeeLabel('l1'))
    expect(only('LabelPage').props.offset).toBe(0)
  })

  it('returns to the existing day when its own row is opened', () => {
    const close = render()
    act(() => only('DayPage').props.onSeeLabel('l1'))
    act(() => only('LabelPage').props.onOpenDay('e1'))
    act(() => { mocks.back?.() })
    expect(close).toHaveBeenCalledOnce()
  })

  it('keeps the draft above the reply face when it unmounts during a send and reopens on failure', async () => {
    let reject!: (error: Error) => void
    mocks.post.mockReturnValue(new Promise((_resolve, fail) => { reject = fail }))
    render()
    act(() => only('DayPage').props.onReply(1))
    act(() => only('ReplyFace').props.onChangeText('lo que llevo'))
    await act(async () => only('ReplyFace').props.onSend())
    expect(only('DayPage').props.entry.id).toBe('e1')
    expect(renderer.root.findAllByType('ReplyFace' as never)).toHaveLength(0)
    await act(async () => reject(new HttpError({ code: 'UNKNOWN', status: 500, message: 'failed' })))
    expect(only('ReplyFace').props.draft).toMatchObject({ text: 'lo que llevo', turn: 1 })
  })

  it('recovers a failed POST after the whole surface closes, keeping its retry id and global haze', async () => {
    let reject!: (error: Error) => void
    mocks.post.mockReturnValueOnce(new Promise((_resolve, fail) => { reject = fail }))
    const close = render()
    act(() => only('DayPage').props.onReply(1))
    act(() => only('ReplyFace').props.onChangeText('lo que llevo'))
    await act(async () => only('ReplyFace').props.onSend())
    act(() => only('DayPage').props.onClose())
    expect(close).toHaveBeenCalledOnce()
    act(() => renderer.unmount())
    await act(async () => reject(new HttpError({ code: 'UNKNOWN', status: 500, message: 'failed' })))
    expect(mocks.show).toHaveBeenCalledWith(expect.objectContaining({ message: 'reply.compose.failed.haze' }))

    render()
    await act(async () => only('DayPage').props.onReply(1))
    expect(only('ReplyFace').props.draft.text).toBe('lo que llevo')
    mocks.post.mockResolvedValueOnce(BASE)
    await act(async () => only('ReplyFace').props.onSend())
    expect(mocks.post.mock.calls[1]![1]).toEqual(mocks.post.mock.calls[0]![1])
    act(() => renderer.unmount())
    render()
    act(() => only('DayPage').props.onReply(1))
    expect(only('ReplyFace').props.draft.text).toBe('')
  })

  it('keeps a 409 reply readable and blocks commit using the refreshed permission', async () => {
    mocks.post.mockRejectedValue(new HttpError({ code: 'REPLY_CLOSED', status: 409, message: 'closed' }))
    mocks.get.mockResolvedValueOnce(BASE).mockResolvedValue({ ...BASE, canReply: false })
    render()
    act(() => only('DayPage').props.onReply(1))
    act(() => only('ReplyFace').props.onChangeText('mis palabras'))
    await act(async () => only('ReplyFace').props.onSend())
    expect(only('ReplyFace').props).toMatchObject({ canReply: false, draft: { text: 'mis palabras', turn: 1 } })
    act(() => only('ReplyFace').props.onCancel())
    expect(only('DayPage').props.entry.id).toBe('e1')
  })

  it('pops the reply before closing and discards canceled text', () => {
    const close = render()
    act(() => only('DayPage').props.onReply(2))
    act(() => only('ReplyFace').props.onChangeText('sin enviar'))
    act(() => { mocks.back?.() })
    expect(only('DayPage').props.entry.id).toBe('e1')
    expect(close).not.toHaveBeenCalled()
    act(() => only('DayPage').props.onReply(2))
    expect(only('ReplyFace').props.draft.text).toBe('')
    expect(mocks.post).not.toHaveBeenCalled()
  })

  it('updates the turn-1 answer while the reply face stays mounted', async () => {
    render()
    await act(async () => only('DayPage').props.onReply(2))
    expect(only('ReplyFace').props.answer).toBeNull()

    act(() => setQueryData(['day-extras', 'e1'], {
      ...BASE,
      replies: [{
        id: 'r1', turn: 1, text: 'her reply', answer: 'Tides received it',
        answerSource: null, support: false, createdAt: '2026-10-29T10:00:00Z',
      }],
    } satisfies Models.DayExtras))

    expect(only('ReplyFace').props.answer).toBe('Tides received it')
  })

  it('enables replies on the full composer day surface', () => {
    render(false, 'composer')
    expect(only('DayPage').props.onReply).toBeTypeOf('function')
  })

  it('does not offer reply when the surface is read-only', () => {
    render(true)
    expect(only('DayPage').props.onReply).toBeUndefined()
  })

  describe('[reading first and open that day]', () => {
    let stack!: ReturnType<typeof useDaySurfaceStack>
    const Harness = ({ origin, pageOrigin }: { origin: 'diary' | 'today'; pageOrigin: 'composer' | 'reopened' }) => {
      stack = useDaySurfaceStack({ origin, page: { kind: 'day', entryId: 'e1' } })
      return createElement(DaySurfacePages, {
        stack, open: true, openProgress: { value: 1 } as never, readOnly: false, origin: pageOrigin, safetyConcern: false,
        entry: { id: 'e1', reflection: 'her words' } as Models.MoodEntry,
      })
    }
    const mount = (origin: 'diary' | 'today', pageOrigin: 'composer' | 'reopened') => {
      act(() => { renderer = TestRenderer.create(createElement(Harness, { origin, pageOrigin })) })
    }

    it('Given the reading opened from Today, should lead with the reading', () => {
      mount('today', 'reopened')
      expect(only('DayPage').props.presentation).toBe('reading-first')
    })

    it.each([['diary', 'reopened'], ['today', 'composer'], ['diary', 'composer']] as const)('Given a %s stack and a %s page, should keep the entry first', (origin, pageOrigin) => {
      mount(origin, pageOrigin)
      expect(only('DayPage').props.presentation).toBe('entry-first')
    })

    it('Given Open that day, should push that day entry-first and return to the reading-first root on back', () => {
      mount('today', 'reopened')
      act(() => only('DayPage').props.onOpenDay('e2'))
      expect(only('DayPage').props.entry.id).toBe('e2')
      expect(only('DayPage').props.presentation).toBe('entry-first')
      act(() => { mocks.back?.() })
      expect(only('DayPage').props.entry.id).toBe('e1')
      expect(only('DayPage').props.presentation).toBe('reading-first')
    })

    it('Given the opened day is gone, should show the soft deleted-day state with a way back', () => {
      mount('today', 'reopened')
      act(() => only('DayPage').props.onOpenDay('gone'))
      expect(renderer.root.findAllByType('DayPage' as never)).toHaveLength(0)
      act(() => only('DayMissing').props.onBack())
      expect(only('DayPage').props.entry.id).toBe('e1')
    })

    it('Given the opened day failed to load, should offer a retry and never the deleted-day line', () => {
      mount('today', 'reopened')
      act(() => only('DayPage').props.onOpenDay('broken'))
      expect(renderer.root.findAllByType('DayMissing' as never)).toHaveLength(0)
      expect(only('DayLoadFailed').props.onRetry).toBeTypeOf('function')
    })

    it('Given the opened day is still loading, should show the page skeleton with the pill from the first frame', () => {
      mount('today', 'reopened')
      act(() => only('DayPage').props.onOpenDay('slow'))
      expect(renderer.root.findAllByType('DayMissing' as never)).toHaveLength(0)
      expect(renderer.root.findAllByType('DayPage' as never)).toHaveLength(0)
      expect(only('DayPageSkeleton').props.backLabel).toBe('theme.page.back')
    })

    it('Given the day is in but its extras are still out, should keep the skeleton and then show the page', () => {
      mount('diary', 'reopened')
      mocks.extrasLoading = true
      act(() => only('DayPage').props.onOpenDay('e9'))
      expect(renderer.root.findAllByType('DayPage' as never)).toHaveLength(0)
      expect(only('DayPageSkeleton').props.backLabel).toBe('theme.page.back')
      mocks.extrasLoading = false
      act(() => only('DayPageSkeleton').props.onBack())
    })

    it('Given the first reading fetch is still out, should keep the skeleton', () => {
      mount('diary', 'reopened')
      mocks.readingSettled = false
      act(() => only('DayPage').props.onOpenDay('e9'))
      expect(renderer.root.findAllByType('DayPage' as never)).toHaveLength(0)
      expect(renderer.root.findAllByType('DayPageSkeleton' as never)).toHaveLength(1)
    })

    it('Given everything is already settled, should show no skeleton at all', () => {
      mount('diary', 'reopened')
      act(() => only('DayPage').props.onOpenDay('e9'))
      expect(renderer.root.findAllByType('DayPageSkeleton' as never)).toHaveLength(0)
      expect(only('DayPage').props.entry.id).toBe('e9')
    })

    it.each([
      ['today', 'nav.today'],
      ['diary', 'nav.journey'],
    ] as const)('Given the first page of a %s surface, should name %s as where back goes', (origin, key) => {
      mount(origin, 'reopened')
      expect(only('DayPage').props.backLabel).toBe(key)
    })

    it('Given a day pushed on top of another page, should say Volver', () => {
      mount('diary', 'reopened')
      act(() => only('DayPage').props.onOpenDay('e9'))
      expect(only('DayPage').props.backLabel).toBe('theme.page.back')
    })
  })

  describe('[dream pages and the label fade]', () => {
    const DREAM = { id: 'd1', localDayKey: '2026-10-29', text: 'agua', moodSlot: 1, descriptor: 'x' } as Models.DreamEntry
    let stack!: ReturnType<typeof useDaySurfaceStack>
    const onDreamSaved = vi.fn()
    const Harness = ({ origin, readOnly = false }: { origin: 'diary' | 'today'; readOnly?: boolean }) => {
      stack = useDaySurfaceStack({ origin })
      return createElement(DaySurfacePages, {
        stack, open: true, openProgress: { value: 1 } as never, readOnly, origin: 'reopened', safetyConcern: false, onDreamSaved,
      })
    }
    const mount = (origin: 'diary' | 'today' = 'diary') => { act(() => { renderer = TestRenderer.create(createElement(Harness, { origin })) }) }
    const topFor = (type: string) => renderer.root.findAllByType(type as never)

    it('removes dream editing and gates an already open composer when read-only', () => {
      mount()
      act(() => stack.push.open('diary', { kind: 'dream', dreamId: 'd1' }))
      act(() => renderer.update(createElement(Harness, { origin: 'diary', readOnly: true })))
      expect(only('DreamPage').props.onEdit).toBeUndefined()
      expect(only('DreamPage').props.canEdit({ ...DREAM, localDayKey: dayKeyOfDate(new Date()) })).toBe(false)
      act(() => stack.push.compose('2026-10-29', DREAM))
      expect(only('DreamComposer').props.readOnly).toBe(true)
    })

    it('Given the Diario opens a dream, should go dream, day and back with Android back', () => {
      mount()
      act(() => stack.push.open('diary', { kind: 'dream', dreamId: 'd1' }))
      expect(only('DreamPage').props.dreamId).toBe('d1')
      act(() => only('DreamPage').props.onOpenDay('e9'))
      expect(only('DayPage').props.entry.id).toBe('e9')
      act(() => { mocks.back?.() })
      expect(only('DreamPage').props.dreamId).toBe('d1')
      act(() => { expect(mocks.back?.()).toBe(true) })
      expect(renderer.root.findAllByType('DreamPage' as never)).toHaveLength(0)
      expect(stack.pages).toEqual([])
    })

    it('Given a day opened from the Diario, should offer the night slot and walk day, dream, back', () => {
      mount()
      act(() => stack.push.open('diary', { kind: 'day', entryId: 'e3' }))
      expect(only('DayPage').props.nightSlot.props.onOpenDream).toBeTypeOf('function')
      act(() => only('DayPage').props.nightSlot.props.onOpenDream('d1'))
      expect(only('DreamPage').props.dreamId).toBe('d1')
      act(() => only('DreamPage').props.onOpenDay('e3'))
      expect(only('DayPage').props.entry.id).toBe('e3')
      expect(stack.pages).toEqual([{ kind: 'day', entryId: 'e3' }])
    })

    it('Given a day opened under the Today origin, should never offer a route to a dream', () => {
      mount('today')
      act(() => stack.push.open('today', { kind: 'day', entryId: 'e3' }))
      expect(only('DayPage').props.nightSlot).toBeUndefined()
    })

    it('Given a dream of another day, should not offer the edit; given today, should open the composer with it', () => {
      mount()
      act(() => stack.push.open('diary', { kind: 'dream', dreamId: 'd1' }))
      const props = only('DreamPage').props
      expect(props.canEdit({ ...DREAM, localDayKey: '2000-01-01' })).toBe(false)
      expect(props.canEdit({ ...DREAM, localDayKey: dayKeyOfDate(new Date()) })).toBe(true)
      act(() => props.onEdit(DREAM))
      expect(only('DreamComposer').props).toMatchObject({ nightDayKey: DREAM.localDayKey, existing: DREAM })
    })

    it('Given the door composer saves, should hand the dream to the shell rather than pop a page', () => {
      mount()
      act(() => stack.push.open('diary', { kind: 'dream-compose', nightDayKey: '2026-10-29', dream: null }))
      expect(only('DreamComposer').props.existing).toBeNull()
      act(() => only('DreamComposer').props.onSaved(DREAM))
      expect(onDreamSaved).toHaveBeenCalledWith(DREAM)
    })

    it('Given an edit saves from the dream page, should pop back to that page', () => {
      mount()
      act(() => stack.push.open('diary', { kind: 'dream', dreamId: 'd1' }))
      act(() => stack.push.compose('2026-10-29', DREAM))
      act(() => only('DreamComposer').props.onSaved(DREAM))
      expect(only('DreamPage').props.dreamId).toBe('d1')
      expect(onDreamSaved).not.toHaveBeenCalled()
    })

    it('Given the composer is open, should leave Android back to the composer itself', () => {
      mount()
      act(() => stack.push.open('diary', { kind: 'dream-compose', nightDayKey: '2026-10-29', dream: null }))
      expect(mocks.back).toBeNull()
    })

    it('Given a label is pushed, should fade it in and out like the other pages', () => {
      mount()
      act(() => stack.push.open('diary', { kind: 'day', entryId: 'e3' }))
      act(() => only('DayPage').props.onSeeLabel('l1'))
      const frame = topFor('AnimatedView').find((node) => node.props.entering === FADE.entering && node.findAllByType('LabelPage' as never).length === 1 && node.props.exiting === FADE.phaseExiting)
      expect(frame).toBeDefined()
    })

    it('Given a covered label is uncovered, should reuse its frame without a new entering fade', () => {
      mount()
      act(() => stack.push.open('diary', { kind: 'day', entryId: 'e3' }))
      act(() => only('DayPage').props.onSeeLabel('l1'))
      const labelFrame = () => topFor('AnimatedView').find((node) => node.findAllByType('LabelPage' as never).length === 1 && node.props.exiting === FADE.phaseExiting)!
      const before = labelFrame()
      act(() => only('LabelPage').props.onOpenDay('e4'))
      expect(labelFrame().props.pointerEvents).toBe('none')
      act(() => { mocks.back?.() })
      expect(labelFrame()).toBe(before)
      expect(labelFrame().props.pointerEvents).toBe('auto')
    })
  })
})
