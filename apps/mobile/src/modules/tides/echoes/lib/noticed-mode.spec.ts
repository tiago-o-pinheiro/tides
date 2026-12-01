import { describe, expect, it } from 'vitest'
import { type Models } from '@tides/models'
import { noticedModeOf } from './noticed-mode'

const VIEW = { impressions: [], setAside: [], enabled: true, consent: 'granted', offerable: true } as unknown as Models.AwarenessView

const BASE = {
  view: VIEW,
  consent: 'granted',
  offerable: true,
  entryCount: 3,
  dismissed: false,
  supportActive: false,
} as const

describe('[noticedModeOf]', () => {
  it('Given consent granted, should be on', () => {
    expect(noticedModeOf(BASE)).toBe('on')
  })

  it('Given a view still loading, should be hidden with no skeleton', () => {
    expect(noticedModeOf({ ...BASE, view: null })).toBe('hidden')
  })

  it('Given no check-in yet, should be hidden even when offerable', () => {
    expect(noticedModeOf({ ...BASE, consent: 'never-chosen', entryCount: 0 })).toBe('hidden')
    expect(noticedModeOf({ ...BASE, consent: 'never-chosen', entryCount: undefined })).toBe('hidden')
  })

  it('Given the care state, should be hidden', () => {
    expect(noticedModeOf({ ...BASE, supportActive: true })).toBe('hidden')
  })

  it('Given never chosen and offerable, should offer', () => {
    expect(noticedModeOf({ ...BASE, consent: 'never-chosen' })).toBe('offer')
    expect(noticedModeOf({ ...BASE, consent: undefined })).toBe('offer')
  })

  it('Given the offer was dismissed, should be hidden', () => {
    expect(noticedModeOf({ ...BASE, consent: 'never-chosen', dismissed: true })).toBe('hidden')
  })

  it('Given not offerable, should never offer', () => {
    expect(noticedModeOf({ ...BASE, consent: 'never-chosen', offerable: false })).toBe('hidden')
    expect(noticedModeOf({ ...BASE, consent: 'never-chosen', offerable: undefined })).toBe('hidden')
  })

  it('Given consent withdrawn, should be hidden and not offer again here', () => {
    expect(noticedModeOf({ ...BASE, consent: 'withdrawn' })).toBe('hidden')
  })
})
