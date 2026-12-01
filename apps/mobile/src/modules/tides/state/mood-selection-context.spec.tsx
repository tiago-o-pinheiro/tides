import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import {
  MoodSelectionProvider,
  useMoodSelection,
} from './mood-selection-context'

const mocks = vi.hoisted(() => ({
  takePendingOnboardingMood: vi.fn<() => number | null>(() => null),
}))

vi.mock('../../../core/services/prefs', () => ({
  takePendingOnboardingMood: mocks.takePendingOnboardingMood,
}))

const Probe = ({ onRender }: { onRender: (mood: number | null) => void }) => {
  const { mood } = useMoodSelection()
  onRender(mood)
  return null
}

const renderWithProvider = (onRender: (mood: number | null) => void) => {
  let renderer: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(
      createElement(
        MoodSelectionProvider,
        null,
        createElement(Probe, { onRender }),
      ),
    )
  })
  return renderer!
}

describe('[MoodSelectionProvider]', () => {
  beforeEach(() => {
    mocks.takePendingOnboardingMood.mockClear()
  })

  it('Given no rehearsal mood was left behind, should seed the selection empty', () => {
    mocks.takePendingOnboardingMood.mockReturnValue(null)
    const seen: Array<number | null> = []

    renderWithProvider((mood) => seen.push(mood))

    expect(seen).toEqual([null])
  })

  it('Given the onboarding rehearsal left a mood behind, should seed the selection with it', () => {
    mocks.takePendingOnboardingMood.mockReturnValue(3)
    const seen: Array<number | null> = []

    renderWithProvider((mood) => seen.push(mood))

    expect(seen).toEqual([3])
  })

  it('Given a seeded mood, should take the handoff value only once', () => {
    mocks.takePendingOnboardingMood.mockReturnValue(1)

    renderWithProvider(() => {})

    expect(mocks.takePendingOnboardingMood).toHaveBeenCalledTimes(1)
  })

  it('Given a dream saved from the dial, when the selection is cleared, should return the dial to idle and forget the word', () => {
    mocks.takePendingOnboardingMood.mockReturnValue(null)
    let selection: ReturnType<typeof useMoodSelection> | null = null
    const Capture = () => {
      selection = useMoodSelection()
      return null
    }
    act(() => {
      TestRenderer.create(createElement(MoodSelectionProvider, null, createElement(Capture)))
    })

    act(() => {
      selection!.setMood(2)
    })
    act(() => {
      selection!.clearMood()
    })

    expect(selection!.mood).toBeNull()
    expect(selection!.moodRef.current).toBeNull()
  })
})
