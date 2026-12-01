import { describe, expect, it } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { EMAIL_AUTH_MAX_ATTEMPTS } from '@tides/models'
import { useCodeAttempts, type CodeAttemptOutcome } from './use-code-attempts'

type Attempts = ReturnType<typeof useCodeAttempts>

const mount = () => {
  let latest: Attempts
  const Probe = () => {
    latest = useCodeAttempts()
    return null
  }
  act(() => {
    TestRenderer.create(createElement(Probe))
  })
  return () => latest
}

const fail = (attempts: () => Attempts): CodeAttemptOutcome => {
  let outcome: CodeAttemptOutcome = 'mismatch'
  act(() => {
    outcome = attempts().registerMismatch()
  })
  return outcome
}

describe('[useCodeAttempts]', () => {
  it('Given the early tries, should say only that the code did not match', () => {
    const attempts = mount()

    for (let attempt = 1; attempt < EMAIL_AUTH_MAX_ATTEMPTS - 1; attempt += 1) {
      expect(fail(attempts)).toBe('mismatch')
      expect(attempts().note).toEqual({ key: 'auth.email.code.mismatch', atEdge: false })
    }
  })

  it('Given the last try, should warn once — and never count down to it', () => {
    const attempts = mount()
    for (let attempt = 1; attempt < EMAIL_AUTH_MAX_ATTEMPTS - 1; attempt += 1) {
      fail(attempts)
    }

    expect(fail(attempts)).toBe('mismatch')
    expect(attempts().note).toEqual({
      key: 'auth.email.code.mismatch.last',
      atEdge: true,
    })
  })

  it('Given the ceiling, should stop one call short of the server and show no fifth mismatch', () => {
    const attempts = mount()
    for (let attempt = 1; attempt < EMAIL_AUTH_MAX_ATTEMPTS; attempt += 1) {
      fail(attempts)
    }

    expect(fail(attempts)).toBe('exhausted')
    expect(attempts().note).toBeNull()
  })

  it('Given each failure, should hand the field a new token so the digits leave rather than shake', () => {
    const attempts = mount()
    const before = attempts().mismatchToken

    fail(attempts)

    expect(attempts().mismatchToken).toBe(before + 1)
  })

  it('Given a fresh code, should forget the old tries', () => {
    const attempts = mount()
    fail(attempts)
    act(() => {
      attempts().reset()
    })

    expect(attempts().note).toBeNull()
    expect(fail(attempts)).toBe('mismatch')
    expect(attempts().note).toEqual({ key: 'auth.email.code.mismatch', atEdge: false })
  })

  it('Given only the edge warning belongs beside the field, should mark exactly that one note', () => {
    const attempts = mount()
    const edges: boolean[] = []

    for (let attempt = 1; attempt < EMAIL_AUTH_MAX_ATTEMPTS; attempt += 1) {
      fail(attempts)
      edges.push(attempts().note?.atEdge ?? false)
    }

    expect(edges.filter(Boolean)).toHaveLength(1)
    expect(edges.at(-1)).toBe(true)
  })
})
