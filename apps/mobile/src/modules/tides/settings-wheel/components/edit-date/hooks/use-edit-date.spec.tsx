import { describe, expect, it } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { useEditDate } from './use-edit-date'

type Hook = ReturnType<typeof useEditDate>

const renderEditDate = (initial: string | null) => {
  let captured: Hook | undefined
  const Probe = () => {
    captured = useEditDate(initial)
    return null
  }
  act(() => {
    TestRenderer.create(createElement(Probe))
  })
  if (!captured) throw new Error('hook did not run')
  return {
    get current() {
      if (!captured) throw new Error('hook did not run')
      return captured
    },
  }
}

describe('[useEditDate] fresh (no prior date)', () => {
  it('Given null initial, should start untouched', () => {
    expect(renderEditDate(null).current.touched).toBe(false)
  })

  it('Given null initial, should seed the computed anchor year (currentYear - 30)', () => {
    const anchorYear = new Date().getFullYear() - 30
    const hook = renderEditDate(null).current
    expect(hook.state).toEqual({ d: 1, m: 0, y: anchorYear })
  })

  it('Given an identical-value onChange (mount / settle echo), should NOT flip touched', () => {
    const ref = renderEditDate(null)
    act(() => {
      ref.current.setDay(ref.current.state.d)
      ref.current.setMonth(ref.current.state.m)
      ref.current.setYear(ref.current.state.y)
    })
    expect(ref.current.touched).toBe(false)
  })

  it('Given a different-value onChange, should flip touched and stay touched', () => {
    const ref = renderEditDate(null)
    act(() => {
      ref.current.setDay(ref.current.state.d + 1)
    })
    expect(ref.current.touched).toBe(true)
    act(() => {
      ref.current.setDay(ref.current.state.d)
    })
    expect(ref.current.touched).toBe(true)
  })
})

describe('[useEditDate] existing date', () => {
  it('Given a real initial, should parse it and stay untouched', () => {
    const hook = renderEditDate('1988-11-09').current
    expect(hook.state).toEqual({ d: 9, m: 10, y: 1988 })
    expect(hook.touched).toBe(false)
    expect(hook.formatted).toBe('1988-11-09')
  })

  it('Given a real initial re-selected to the same value, should stay untouched', () => {
    const ref = renderEditDate('1988-11-09')
    act(() => {
      ref.current.setYear(1988)
    })
    expect(ref.current.touched).toBe(false)
  })

  it('Given a real initial changed to a new value, should flip touched', () => {
    const ref = renderEditDate('1988-11-09')
    act(() => {
      ref.current.setYear(1990)
    })
    expect(ref.current.touched).toBe(true)
    expect(ref.current.formatted).toBe('1990-11-09')
  })
})

describe('[useEditDate] minimum age', () => {
  it('Given the wheel, should offer no year later than sixteen years ago', () => {
    const hook = renderEditDate(null).current
    expect(hook.years[0]).toBe(new Date().getFullYear() - 16)
  })

  it('Given a year that makes the person fifteen, should snap back to the sixteenth birthday', () => {
    const ref = renderEditDate(null)
    const now = new Date()
    act(() => {
      ref.current.setYear(now.getFullYear() - 16)
      ref.current.setMonth(11)
      ref.current.setDay(31)
    })
    const latest = new Date(now.getFullYear() - 16, now.getMonth(), now.getDate())
    expect(ref.current.state).toEqual({
      y: latest.getFullYear(),
      m: latest.getMonth(),
      d: latest.getDate(),
    })
  })
})
