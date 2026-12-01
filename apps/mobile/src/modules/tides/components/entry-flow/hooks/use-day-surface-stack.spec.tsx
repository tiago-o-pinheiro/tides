import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { afterEach, describe, expect, it } from 'vitest'
import { type Models } from '@tides/models'
import { useDaySurfaceStack } from './use-day-surface-stack'

const renderers: TestRenderer.ReactTestRenderer[] = []
afterEach(() => { act(() => renderers.splice(0).forEach((renderer) => renderer.unmount())) })

const harness = (initial: Parameters<typeof useDaySurfaceStack>[0] = { origin: 'today', page: { kind: 'day', entryId: 'e1' } }) => {
  let stack!: ReturnType<typeof useDaySurfaceStack>
  const Probe = () => { stack = useDaySurfaceStack(initial); return null }
  act(() => { renderers.push(TestRenderer.create(createElement(Probe))) })
  return () => stack
}

describe('[useDaySurfaceStack]', () => {
  it('collapses a repeated Ecos label and returns to the Ecos root', () => {
    const stack = harness({ origin: 'ecos' })
    act(() => stack().push.label('l1'))
    act(() => stack().push.day('e2'))
    act(() => stack().push.label('l1'))
    expect((stack().pages.at(-1) ?? null)).toEqual({ kind: 'label', labelId: 'l1' })
    act(() => { expect(stack().back()).toBe(false) })
    expect((stack().pages.at(-1) ?? null)).toBeNull()
    expect(stack().origin).toBe('ecos')
  })

  it('collapses sky and weekly pages by identity while retaining their origin', () => {
    const stack = harness({ origin: 'ecos' })
    const weekly = { id: 'w1' } as Models.InsightItem
    act(() => stack().push.sky())
    act(() => stack().push.weekly(weekly))
    act(() => stack().push.day('e2'))
    act(() => stack().push.weekly(weekly))
    act(() => { expect(stack().back()).toBe(true) })
    expect((stack().pages.at(-1) ?? null)).toEqual({ kind: 'sky' })
    act(() => stack().push.label('l1'))
    act(() => stack().push.sky())
    act(() => { expect(stack().back()).toBe(false) })
    expect((stack().pages.at(-1) ?? null)).toBeNull()
    expect(stack().origin).toBe('ecos')
  })

  it('pushes a label and returns to the original day on back', () => {
    const stack = harness()
    act(() => stack().push.label('l1'))
    expect((stack().pages.at(-1) ?? null)).toEqual({ kind: 'label', labelId: 'l1' })
    act(() => { expect(stack().back()).toBe(true) })
    expect((stack().pages.at(-1) ?? null)).toEqual({ kind: 'day', entryId: 'e1' })
    act(() => { expect(stack().back()).toBe(false) })
    expect((stack().pages.at(-1) ?? null)).toBeNull()
    expect(stack().origin).toBe('today')
  })

  it('opens a row as a day and returns to its label before the original day', () => {
    const stack = harness()
    act(() => stack().push.label('l1'))
    act(() => stack().push.day('e2'))
    expect((stack().pages.at(-1) ?? null)).toEqual({ kind: 'day', entryId: 'e2' })
    act(() => { stack().back() })
    expect((stack().pages.at(-1) ?? null)).toEqual({ kind: 'label', labelId: 'l1' })
    act(() => { stack().back() })
    expect((stack().pages.at(-1) ?? null)).toEqual({ kind: 'day', entryId: 'e1' })
  })

  it('pops to the current day instead of pushing a duplicate row', () => {
    const stack = harness()
    act(() => stack().push.label('l1'))
    act(() => stack().push.day('e1'))
    expect((stack().pages.at(-1) ?? null)).toEqual({ kind: 'day', entryId: 'e1' })
    act(() => { expect(stack().back()).toBe(false) })
  })

  it('pushes a reply and reopens the same turn after a failed send', () => {
    const stack = harness()
    act(() => stack().push.reply('e1', 2))
    expect((stack().pages.at(-1) ?? null)).toEqual({ kind: 'reply', entryId: 'e1', turn: 2 })
    act(() => { stack().back() })
    act(() => stack().push.label('l1'))
    act(() => stack().push.reply('e1', 2))
    expect((stack().pages.at(-1) ?? null)).toEqual({ kind: 'reply', entryId: 'e1', turn: 2 })
    act(() => { stack().back() })
    expect((stack().pages.at(-1) ?? null)).toEqual({ kind: 'day', entryId: 'e1' })
  })

  it('collapses a repeated dream and returns to the Diario root', () => {
    const stack = harness({ origin: 'diary' })
    act(() => stack().push.dream('d1'))
    act(() => stack().push.day('e2'))
    act(() => stack().push.dream('d1'))
    expect(stack().pages).toEqual([{ kind: 'dream', dreamId: 'd1' }])
    act(() => { expect(stack().back()).toBe(false) })
    expect(stack().pages).toEqual([])
    expect(stack().origin).toBe('diary')
  })

  it('keeps one composer per night and leaves the whole stack at once on back to the root', () => {
    const stack = harness({ origin: 'diary' })
    act(() => stack().push.dream('d1'))
    act(() => stack().push.compose('2026-10-29'))
    act(() => stack().push.compose('2026-10-29'))
    expect(stack().pages.map((page) => page.kind)).toEqual(['dream', 'dream-compose'])
    act(() => { expect(stack().back(true)).toBe(false) })
    expect(stack().pages).toEqual([])
  })

  it('replaces the stack when a new root opens', () => {
    const stack = harness({ origin: 'ecos' })
    act(() => stack().push.sky())
    act(() => stack().push.open('diary', { kind: 'dream', dreamId: 'd2' }))
    expect(stack().origin).toBe('diary')
    expect(stack().pages).toEqual([{ kind: 'dream', dreamId: 'd2' }])
  })
})
