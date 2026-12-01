import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { describe, expect, it, vi } from 'vitest'
import { type Models } from '@tides/models'

vi.mock('react-native', () => ({
  Text: 'Text',
  View: 'View',
  StyleSheet: { create: (value: unknown) => value, absoluteFillObject: {} },
  Platform: { OS: 'ios', select: (choices: Record<string, unknown>) => choices.ios },
}))
vi.mock('react-native-reanimated', () => ({ Easing: { bezier: () => (t: number) => t } }))
vi.mock('@tides/ui/theme', async () => {
  const { darkColors } = await import('@tides/styleguide')
  return {
    useTheme: () => ({ scheme: 'dark', colors: darkColors }),
    byScheme: <T,>(factory: (colors: typeof darkColors, scheme: string) => T) => () => factory(darkColors, 'dark'),
  }
})
vi.mock('../../../language', () => ({
  useTranslate: () => (key: string, args?: Record<string, string>) => `${key}${args ? ` ${JSON.stringify(args)}` : ''}`,
}))

import { DayDots, sortedEvidence } from './day-dots'

const evidence: Models.PatternDayEvidence = {
  version: 1,
  from: '2026-10-01',
  to: '2026-10-04',
  groups: [
    { conditionKey: 'cloud', days: [{ localDayKey: '2026-10-03', moodSlot: 4 }, { localDayKey: '2026-10-01', moodSlot: 0 }, { localDayKey: '2026-10-04', moodSlot: null }] },
    { conditionKey: 'clear', days: [{ localDayKey: '2026-10-02', moodSlot: 2 }] },
  ],
}

const mount = (value: Models.PatternDayEvidence | undefined) => {
  let tree!: TestRenderer.ReactTestRenderer
  act(() => {
    tree = TestRenderer.create(createElement(DayDots, { evidence: value, narrative: 'The actual finding.' }))
  })
  return tree
}

const text = (tree: TestRenderer.ReactTestRenderer) =>
  tree.root.findAllByType('Text' as never).map((node) => node.children.join('')).join(' ')

describe('[DayDots]', () => {
  it('Given evidence, should sort each dot row by chosen word with unknown words last, without touching the input', () => {
    expect(sortedEvidence(evidence)![0]!.days.map((day) => day.moodSlot)).toEqual([0, 4, null])
    expect(evidence.groups[0]!.days[0]!.moodSlot).toBe(4)
  })

  it('Given evidence, should speak the finding and the chosen words and show a caption with no score', () => {
    const tree = mount(evidence)
    const image = tree.root.findAllByType('View' as never).find((node) => node.props.accessibilityRole === 'image')!

    expect(image.props.accessibilityLabel).toContain('The actual finding.')
    expect(image.props.accessibilityLabel).toContain('today.mood.0')
    expect(text(tree)).toContain('echoes.repeats.caption')
    expect(text(tree)).not.toMatch(/%|axis|score|rank/)
  })

  it.each([undefined, { ...evidence, groups: [{ ...evidence.groups[0]!, conditionKey: 'unknown' }, evidence.groups[1]!] }])(
    'Given no supported day evidence, should omit the dots and their caption',
    (value) => {
      const tree = mount(value)

      expect(text(tree)).not.toContain('echoes.repeats.caption')
      expect(tree.root.findAllByType('View' as never).some((node) => node.props.accessibilityRole === 'image')).toBe(false)
    },
  )
})
