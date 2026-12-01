import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { describe, expect, it } from 'vitest'
import { type Models } from '@tides/models'
import { useDaySurface } from './use-day-surface'

type Surface = ReturnType<typeof useDaySurface>

const ENTRY = { id: 'e1' } as Models.MoodEntry

const harness = (open: boolean) => {
  let surface!: Surface
  const Probe = (props: { open: boolean }) => {
    surface = useDaySurface(props.open)
    return null
  }
  let renderer!: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(createElement(Probe, { open }))
  })
  return {
    current: () => surface,
    reopen: () => {
      act(() => renderer.update(createElement(Probe, { open: false })))
      act(() => renderer.update(createElement(Probe, { open: true })))
    },
  }
}

describe('[useDaySurface]', () => {
  it('Given a save, should hold the saved entry for the day page', () => {
    const surface = harness(true)
    act(() => surface.current().showSaved(ENTRY))
    expect(surface.current().saved).toBe(ENTRY)
  })

  it('Given "add a few words", should remember the entry the composer reopens on', () => {
    const surface = harness(true)
    act(() => surface.current().addWordsTo(ENTRY))
    expect(surface.current().adding).toEqual({ entry: ENTRY, joined: null, step: 2 })
  })

  it('Given an edit of today, should remember the step the hold would have opened on', () => {
    const surface = harness(true)
    act(() => surface.current().addWordsTo(ENTRY, null, 0))
    expect(surface.current().adding).toEqual({ entry: ENTRY, joined: null, step: 0 })
  })

  it('Given words carried from the day page, should remember where her new words start on the page', () => {
    const surface = harness(true)
    const joined = { note: 'antes\n\ndespués', broughtFrom: 7 }
    act(() => surface.current().addWordsTo(ENTRY, joined))
    expect(surface.current().adding).toEqual({ entry: ENTRY, joined, step: 2 })
  })

  it('Given the words added and saved, should stop adding and show the new save', () => {
    const surface = harness(true)
    const updated = { id: 'e1', reflection: 'unas palabras' } as Models.MoodEntry
    act(() => surface.current().addWordsTo(ENTRY))
    act(() => surface.current().showSaved(updated))
    expect(surface.current().adding).toBeNull()
    expect(surface.current().saved).toBe(updated)
  })

  it('Given a new opening, should forget the last save', () => {
    const surface = harness(true)
    act(() => surface.current().showSaved(ENTRY))
    surface.reopen()
    expect(surface.current().saved).toBeNull()
  })
})
