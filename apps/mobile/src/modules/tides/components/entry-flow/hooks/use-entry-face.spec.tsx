import { describe, expect, it } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { useEntryFace } from './use-entry-face'

type Face = ReturnType<typeof useEntryFace>

type FaceArgs = { open: boolean; opensOnDay?: boolean }

const harness = (initial: FaceArgs) => {
  let face!: Face
  const Probe = (props: FaceArgs) => {
    face = useEntryFace(props)
    return null
  }
  let renderer!: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(createElement(Probe, initial))
  })
  return {
    current: () => face,
    rerender: (props: FaceArgs) =>
      act(() => {
        renderer.update(createElement(Probe, props))
      }),
  }
}

describe('[useEntryFace]', () => {
  it('Given Today opening, should offer only the moment composer and never a dream choice', () => {
    expect(harness({ open: true }).current().face).toBe('moment')
  })

  it('Given the day page asked for, should open straight on it', () => {
    expect(harness({ open: true, opensOnDay: true }).current().face).toBe('day')
  })

  it('Given the composer handing over, should show the day page', () => {
    const face = harness({ open: true })

    act(() => face.current().setFace('day'))

    expect(face.current().face).toBe('day')
  })

  it('Given each opening, should count it so the composer starts fresh every time', () => {
    const face = harness({ open: true })
    const first = face.current().openCount

    face.rerender({ open: false })
    face.rerender({ open: true })

    expect(face.current().openCount).toBe(first + 1)
  })
})
