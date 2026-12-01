import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement, useRef, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

/**
 * Two presses in this tree reach the network and no others: the intro's
 * affirmative act, which sends the consent, and the closing surface's *keep*,
 * which sends the answers. Nothing about the person is persisted before the
 * second one. Every other file, including every surface and every stage hook,
 * stays as sealed as it was before either write path landed (spec §0.3, §18.6).
 */

const FORBIDDEN_IMPORTS = [
  'http-client',
  'core/services/cache',
  'core/services/outbox',
  'core/services/prefs',
  'core/services/questions',
  'expo-secure-store',
  'async-storage',
  '@tides/react-kit',
]

/**
 * A whitelist, never an enumeration of the tree: a file that is not named here
 * is fully guarded, so adding one can only ever tighten this test. The allowance
 * is per-import, so widening the exempt file to a second storage route is red.
 */
const STORAGE_EXEMPTIONS: Readonly<Record<string, readonly string[]>> = {
  'questions-host/hooks/use-record-response.ts': ['core/services/outbox'],
  'questions-host/questions-host.tsx': ['core/services/questions'],
}

const TREE_ROOT = new URL('.', import.meta.url).pathname

const sourceFilesUnder = (directory: string): string[] =>
  readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name)
    if (entry.isDirectory()) return sourceFilesUnder(path)
    if (entry.name.includes('.spec.')) return []
    return entry.name.endsWith('.ts') || entry.name.endsWith('.tsx') ? [path] : []
  })

const relativeTo = (file: string): string => file.slice(TREE_ROOT.length)

const importSpecifiersIn = (source: string): string[] =>
  [...source.matchAll(/from\s+'([^']+)'/g)].map((match) => match[1] as string)

const forbiddenReachedBy = (file: string): string[] => {
  const source = readFileSync(file, 'utf-8')
  return FORBIDDEN_IMPORTS.filter((forbidden) =>
    importSpecifiersIn(source).some((specifier) => specifier.includes(forbidden)),
  )
}

describe('[questions] nothing is written', () => {
  it('Given every file that is not the write path, should reach no storage, no cache and no HTTP client', () => {
    for (const file of sourceFilesUnder(TREE_ROOT)) {
      const relative = relativeTo(file)
      if (relative in STORAGE_EXEMPTIONS) continue
      expect({ file: relative, offenders: forbiddenReachedBy(file) }).toEqual({
        file: relative,
        offenders: [],
      })
    }
  })

  it('Given each write path, should reach the one route it is allowed and nothing else', () => {
    for (const [relative, allowed] of Object.entries(STORAGE_EXEMPTIONS)) {
      expect({ file: relative, offenders: forbiddenReachedBy(join(TREE_ROOT, relative)) }).toEqual({
        file: relative,
        offenders: [...allowed],
      })
    }
  })

  it('Given the exemption list, should name files that still exist — a stale allowance guards nothing', () => {
    const present = new Set(sourceFilesUnder(TREE_ROOT).map(relativeTo))

    for (const relative of Object.keys(STORAGE_EXEMPTIONS)) {
      expect({ file: relative, present: present.has(relative) }).toEqual({
        file: relative,
        present: true,
      })
    }
  })

  it('Given every file in the tree, should call `fetch` nowhere — the write path included', () => {
    for (const file of sourceFilesUnder(TREE_ROOT)) {
      const source = readFileSync(file, 'utf-8')
      expect({ file: relativeTo(file), fetches: /\bfetch\s*\(/.test(source) }).toEqual({
        file: relativeTo(file),
        fetches: false,
      })
    }
  })

  it('Given every file in the tree, should never hold the API client — the write path included', () => {
    for (const file of sourceFilesUnder(TREE_ROOT)) {
      const source = readFileSync(file, 'utf-8')
      expect({ file: relativeTo(file), holdsClient: /\bapiClient\b/.test(source) }).toEqual({
        file: relativeTo(file),
        holdsClient: false,
      })
    }
  })

  it('Given the tree walker, should be seeing the files at all', () => {
    expect(sourceFilesUnder(TREE_ROOT).length).toBeGreaterThanOrEqual(8)
  })
})

const mocks = vi.hoisted(() => ({
  record: vi.fn(),
  consent: vi.fn(),
}))

vi.mock('../../../core/services/outbox', () => ({
  recordQuestionsResponse: mocks.record,
}))

vi.mock('../../../core/services/questions', () => ({
  commitQuestionsConsent: mocks.consent,
}))

vi.mock('react-native', () => {
  const primitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: ReactNode }).children)
  return {
    View: primitive('View'),
    Text: primitive('Text'),
    Pressable: primitive('Pressable'),
    ScrollView: primitive('ScrollView'),
    StyleSheet: { create: (value: unknown) => value, absoluteFillObject: {} },
    useWindowDimensions: () => ({ fontScale: 1 }),
    AppState: { addEventListener: () => ({ remove: () => {} }) },
    AccessibilityInfo: {
      isReduceMotionEnabled: () => Promise.resolve(false),
      addEventListener: () => ({ remove: () => {} }),
      setAccessibilityFocus: () => {},
    },
    BackHandler: { addEventListener: () => ({ remove: () => {} }) },
    findNodeHandle: () => null,
  }
})

vi.mock('react-native-reanimated', () => {
  const primitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: ReactNode }).children)
  return {
    default: { View: primitive('AnimatedView'), Text: primitive('AnimatedText') },
    runOnJS:
      <Args extends unknown[]>(fn: (...args: Args) => void) =>
      (...args: Args) =>
        fn(...args),
    useAnimatedStyle: (factory: () => unknown) => factory(),
    useReducedMotion: () => false,
    useSharedValue: (initial: unknown) => {
      const held = useRef<{ value: unknown } | null>(null)
      if (!held.current) held.current = { value: initial }
      return held.current
    },
    withTiming: (toValue: unknown) => toValue,
    Easing: { bezier: () => (progress: number) => progress },
  }
})

vi.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 44, bottom: 34, left: 0, right: 0 }),
}))

vi.mock('expo-haptics', () => ({
  impactAsync: () => Promise.resolve(),
  ImpactFeedbackStyle: { Light: 'light' },
}))

vi.mock('../../language', () => ({
  useTranslate: () => (key: string) => key,
}))

vi.mock('../../../common/components', () => ({
  AtmosphereBackground: (props: { children?: ReactNode }) =>
    createElement('Atmosphere', null, props.children),
  useHaze: () => ({ show: () => {}, dismissAll: () => {}, dedupeReset: () => {} }),}))

vi.mock('@tides/ui', () => ({
  Button: (props: Record<string, unknown>) => createElement('Button', props),
  IconButton: (props: Record<string, unknown>) => createElement('IconButton', props),
  FooterApron: (props: Record<string, unknown>) => createElement('FooterApron', props),
  QuietAction: (props: Record<string, unknown>) => createElement('QuietAction', props),
}))

vi.mock('../../../common/widgets', () => ({
  ChoicePair: (props: { children?: ReactNode }) =>
    createElement('ChoicePair', props, props.children),
}))

import { QUESTION_ITEMS } from './questions.items'
import { QuestionsHost } from './questions-host'

const openHost = () => {
  let renderer: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(
      createElement(QuestionsHost, { open: true, showIntro: true, onClose: () => {} }),
    )
  })
  const root = renderer!.root

  // Every stage change hands over across a departure, an arrival and — into the
  // closing surface — an ambient gap, each scheduled by the commit the previous
  // one ran in, so a single pass would leave the flow mid-exchange.
  const settle = () => {
    for (let pass = 0; pass < 4; pass += 1) {
      act(() => {
        vi.advanceTimersByTime(2000)
      })
    }
  }

  const labelled = (label: string) =>
    root.findAll(
      (node) => typeof node.type === 'string' && node.props.label === label,
    )

  const press = (label: string) => {
    const targets = labelled(label)
    expect({ label, found: targets.length }).toEqual({ label, found: 1 })
    act(() => {
      ;(targets[0]!.props.onPress as () => void)()
    })
    settle()
  }

  const leave = () => {
    const [chrome] = root.findAll(
      (node) => String(node.type) === 'IconButton',
    )
    act(() => {
      ;(chrome!.props.onPress as () => void)()
    })
    settle()
  }

  return { labelled, press, leave }
}

const passEveryItem = (host: ReturnType<typeof openHost>) => {
  for (const _item of QUESTION_ITEMS) host.press('you.questions.pass')
}

beforeEach(() => {
  mocks.record.mockClear()
  mocks.consent.mockClear()
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
})

describe('[questions] leaving writes nothing', () => {
  it('Given the flow is walked to its end and kept, should write exactly one row — the harness can reach the write path', () => {
    const host = openHost()

    host.press('you.questions.intro.accept')
    passEveryItem(host)
    host.press('you.questions.closing.keep')

    expect(mocks.record).toHaveBeenCalledTimes(1)
  })

  it('Given the explanation is left rather than entered, should enqueue nothing and record no decision — leaving is not refusing', () => {
    const host = openHost()

    host.leave()

    expect(mocks.record).not.toHaveBeenCalled()
    expect(mocks.consent).not.toHaveBeenCalled()
  })

  it('Given the act is refused, should record the refusal and enqueue nothing — the record is the only thing a decline leaves behind', () => {
    const host = openHost()

    host.press('you.questions.intro.decline')

    expect(mocks.consent).toHaveBeenCalledExactlyOnceWith('refused')
    expect(mocks.record).not.toHaveBeenCalled()
  })

  it('Given the act is granted, should record the grant before a single question is answered', () => {
    const host = openHost()

    host.press('you.questions.intro.accept')

    expect(mocks.consent).toHaveBeenCalledExactlyOnceWith('granted')
    expect(mocks.record).not.toHaveBeenCalled()
  })

  it('Given the flow is walked to its end and discarded, should enqueue nothing', () => {
    const host = openHost()

    host.press('you.questions.intro.accept')
    passEveryItem(host)
    host.press('you.questions.closing.discard')

    expect(mocks.record).not.toHaveBeenCalled()
  })
})
