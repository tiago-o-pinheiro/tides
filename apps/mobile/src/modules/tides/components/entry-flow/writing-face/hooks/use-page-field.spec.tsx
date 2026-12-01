import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { type NativeSyntheticEvent, type TextInputSelectionChangeEventData } from 'react-native'

vi.mock('react-native', () => ({}))

import { usePageField } from './use-page-field'

type PageField = ReturnType<typeof usePageField>

const selectionAt = (end: number) =>
  ({ nativeEvent: { selection: { start: end, end } } }) as NativeSyntheticEvent<TextInputSelectionChangeEventData>

const harness = (noteLength: number, resting = false) => {
  let field!: PageField
  const Probe = (props: { noteLength: number; resting: boolean }) => {
    field = usePageField(props.noteLength, props.resting)
    return null
  }
  act(() => {
    TestRenderer.create(createElement(Probe, { noteLength, resting }))
  })
  const focus = vi.fn()
  const scrollToEnd = vi.fn()
  ;(field.inputRef as { current: unknown }).current = { focus }
  ;(field.scrollRef as { current: unknown }).current = { scrollToEnd }
  return { field, focus, scrollToEnd }
}

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
})

describe('[usePageField]', () => {
  it('Given the page opens, should bring the keyboard up once the surface has settled', () => {
    const { focus } = harness(0)

    expect(focus).not.toHaveBeenCalled()
    act(() => { vi.advanceTimersByTime(80) })
    expect(focus).toHaveBeenCalledTimes(1)
  })

  it('Given the caret at the end of the words, should follow it down the page', () => {
    const { field, scrollToEnd } = harness(12)

    field.handleSelectionChange(selectionAt(12))
    field.followCaret()

    expect(scrollToEnd).toHaveBeenCalledWith({ animated: false })
  })

  it('Given the caret moved back into the words, should leave the page where the person is reading', () => {
    const { field, scrollToEnd } = harness(12)

    field.handleSelectionChange(selectionAt(3))
    field.followCaret()

    expect(scrollToEnd).not.toHaveBeenCalled()
  })

  it('Given the page resting where her joined words start, should not pull it to the end', () => {
    const { field, scrollToEnd } = harness(40, true)

    field.handleSelectionChange(selectionAt(40))
    field.followCaret()

    expect(scrollToEnd).not.toHaveBeenCalled()
  })
})
