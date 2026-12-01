import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { type Models } from '@tides/models'

const mocks = vi.hoisted(() => ({
  markHeld: vi.fn(),
  markFirst: vi.fn(async () => {}),
}))

vi.mock('../../../modules/tides/lib/held-arrival', () => ({ markHeldReachedBySave: mocks.markHeld }))
vi.mock('../../services/prefs', () => ({ markFirstCheckinSaved: mocks.markFirst }))

import { useEntrySaveBeat } from './use-entry-save-beat'
import { useHeldFlipGuard } from './use-held-flip-guard'

type ShellProps = { heldRaw: boolean; selectionActive: boolean; surfaceOpen: boolean }
type Shell = { held: boolean; beat: ReturnType<typeof useEntrySaveBeat> }

const ENTRY = { id: 'entry-1' } as Models.MoodEntry

const renderShell = (initial: ShellProps) => {
  const shell: { current: Shell | null } = { current: null }
  const Probe = ({ heldRaw, selectionActive, surfaceOpen }: ShellProps) => {
    const { held, releaseHeldDefer } = useHeldFlipGuard({ heldRaw, selectionActive: selectionActive || surfaceOpen })
    shell.current = { held, beat: useEntrySaveBeat({ held, releaseHeldDefer }) }
    return null
  }
  let renderer!: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(createElement(Probe, initial))
  })
  return {
    current: () => shell.current!,
    update: (props: ShellProps) => act(() => renderer.update(createElement(Probe, props))),
  }
}

beforeEach(() => {
  mocks.markHeld.mockClear()
  mocks.markFirst.mockClear()
})

describe('[useEntrySaveBeat]', () => {
  it("Given a first save of the day, should keep Today on the dial under the day page and flip with the beat on close", () => {
    const shell = renderShell({ heldRaw: false, selectionActive: true, surfaceOpen: true })

    act(() => shell.current().beat.noteSaved(ENTRY))
    shell.update({ heldRaw: true, selectionActive: true, surfaceOpen: true })
    expect(shell.current().held).toBe(false)
    expect(mocks.markHeld).not.toHaveBeenCalled()

    act(() => shell.current().beat.settle())

    expect(mocks.markHeld).toHaveBeenCalledTimes(1)
    expect(shell.current().held).toBe(true)
    expect(mocks.markFirst).toHaveBeenCalledTimes(1)
  })

  it('Given the entry comes back after the surface closed, should still arrive held with the beat', () => {
    const shell = renderShell({ heldRaw: false, selectionActive: true, surfaceOpen: true })
    act(() => shell.current().beat.noteSaved(ENTRY))

    act(() => shell.current().beat.settle())
    shell.update({ heldRaw: true, selectionActive: true, surfaceOpen: false })

    expect(mocks.markHeld).toHaveBeenCalledTimes(1)
    expect(shell.current().held).toBe(true)
  })

  it('Given an edit of a day already held, should not replay the arrival beat', () => {
    const shell = renderShell({ heldRaw: true, selectionActive: false, surfaceOpen: true })

    act(() => shell.current().beat.noteSaved(ENTRY))
    act(() => shell.current().beat.settle())

    expect(mocks.markHeld).not.toHaveBeenCalled()
    expect(shell.current().held).toBe(true)
  })

  it('Given the surface closes with nothing saved, should leave Today as it was', () => {
    const shell = renderShell({ heldRaw: false, selectionActive: true, surfaceOpen: true })

    act(() => shell.current().beat.settle())

    expect(mocks.markHeld).not.toHaveBeenCalled()
    expect(shell.current().held).toBe(false)
  })

  it("Given today's entry already existed, should mark the arrival and let the coming entry flip Today at once", () => {
    const shell = renderShell({ heldRaw: false, selectionActive: true, surfaceOpen: true })

    act(() => shell.current().beat.noteSaved(null))
    shell.update({ heldRaw: true, selectionActive: true, surfaceOpen: false })

    expect(mocks.markHeld).toHaveBeenCalledTimes(1)
    expect(shell.current().held).toBe(true)
  })

  it('Given a second close after the beat settled, should not mark again', () => {
    const shell = renderShell({ heldRaw: false, selectionActive: true, surfaceOpen: true })
    act(() => shell.current().beat.noteSaved(ENTRY))
    act(() => shell.current().beat.settle())

    act(() => shell.current().beat.settle())

    expect(mocks.markHeld).toHaveBeenCalledTimes(1)
  })
})
