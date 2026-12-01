import { describe, expect, it } from 'vitest'
import {
  markArrivalSafetyConcern,
  markArrivalSupportOpen,
  takeArrivalSafetyConcern,
  takeArrivalSupportOpen,
} from './arrival-safety-concern'

describe('[arrival-safety-concern]', () => {
  it('Given nothing was marked, should hand back false', () => {
    expect(takeArrivalSafetyConcern()).toBe(false)
  })

  it('Given a concern was marked, should hand it back exactly once', () => {
    markArrivalSafetyConcern()

    expect(takeArrivalSafetyConcern()).toBe(true)
    expect(takeArrivalSafetyConcern()).toBe(false)
  })

  it('Given the support offer was pressed, should hand the open intent back exactly once', () => {
    expect(takeArrivalSupportOpen()).toBe(false)
    markArrivalSupportOpen()

    expect(takeArrivalSupportOpen()).toBe(true)
    expect(takeArrivalSupportOpen()).toBe(false)
  })
})
