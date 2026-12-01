import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { type Models } from '@tides/models'

const BARCELONA_PROFILE = {
  id: 'user-1',
  locationLabel: 'Barcelona, Spain',
  locationLat: 41.3874,
  locationLng: 2.1686,
}

const mocks = vi.hoisted(() => ({
  beginAnchorSession: vi.fn(),
  clearAnchorSession: vi.fn(),
  user: null as null | {
    id: string
    locationLabel: string
    locationLat: number
    locationLng: number
  },
}))

vi.mock('../../../../../core/services/auth', () => ({
  useAuth: () => ({ user: mocks.user }),
}))

vi.mock('../../../lib/anchor-session', () => ({
  beginAnchorSession: mocks.beginAnchorSession,
  clearAnchorSession: mocks.clearAnchorSession,
}))

import { useAnchorPrewarm } from './use-anchor-prewarm'

const EXISTING = { id: 'entry-1' } as Models.MoodEntry

type ProbeProps = { open: boolean; existing: Models.MoodEntry | null }

const Probe = ({ open, existing }: ProbeProps) => {
  useAnchorPrewarm({ open, existing })
  return null
}

const render = (props: ProbeProps): TestRenderer.ReactTestRenderer => {
  let rendered!: TestRenderer.ReactTestRenderer
  act(() => {
    rendered = TestRenderer.create(createElement(Probe, props))
  })
  return rendered
}

const PALMA_PROFILE = { ...BARCELONA_PROFILE, locationLabel: 'Palma', locationLat: 39.57, locationLng: 2.65 }

beforeEach(() => {
  mocks.beginAnchorSession.mockReset()
  mocks.clearAnchorSession.mockReset()
  mocks.user = BARCELONA_PROFILE
})

describe('[useAnchorPrewarm]', () => {
  it('Given the composer opens on a new entry, should start reading the location with the saved place to fall back to', () => {
    render({ open: true, existing: null })

    expect(mocks.beginAnchorSession).toHaveBeenCalledWith({
      label: 'Barcelona, Spain',
      latitude: 41.3874,
      longitude: 2.1686,
    })
  })

  it('Given the composer is closed, should read nothing — the read follows an expressed intent', () => {
    render({ open: false, existing: null })

    expect(mocks.beginAnchorSession).not.toHaveBeenCalled()
  })

  it("Given an existing entry is being edited, should read nothing — editing words does not move the entry's sky", () => {
    render({ open: true, existing: EXISTING })

    expect(mocks.beginAnchorSession).not.toHaveBeenCalled()
  })

  it('Given the composer closes, should discard the session so the next open reads afresh', () => {
    const rendered = render({ open: true, existing: null })

    act(() => rendered.unmount())

    expect(mocks.clearAnchorSession).toHaveBeenCalledTimes(1)
  })

  it('Given the saved place moves while the composer is open, should keep the read already under way', () => {
    const rendered = render({ open: true, existing: null })

    mocks.user = PALMA_PROFILE
    act(() => rendered.update(createElement(Probe, { open: true, existing: null })))

    expect(mocks.beginAnchorSession).toHaveBeenCalledTimes(1)
    expect(mocks.clearAnchorSession).not.toHaveBeenCalled()
  })

  it('Given the saved place moved before the next open, should start that read with the new place', () => {
    const rendered = render({ open: false, existing: null })

    mocks.user = PALMA_PROFILE
    act(() => rendered.update(createElement(Probe, { open: true, existing: null })))

    expect(mocks.beginAnchorSession).toHaveBeenCalledWith({
      label: 'Palma',
      latitude: 39.57,
      longitude: 2.65,
    })
  })
})
