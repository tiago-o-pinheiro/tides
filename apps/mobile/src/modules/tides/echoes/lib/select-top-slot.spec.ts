import { describe, expect, it } from 'vitest'
import { selectTopSlot, type SelectTopSlotInput, type TopSlotKind } from './select-top-slot'

const base: SelectTopSlotInput = {
  isPremium: false,
  horoscopeStatus: 'absent',
  glimpseActive: false,
  layerOn: false,
}

const slotFor = (overrides: Partial<SelectTopSlotInput>): TopSlotKind =>
  selectTopSlot({ ...base, ...overrides })

describe('[selectTopSlot] a glimpse visit', () => {
  it('Given a glimpse is active, should hold the reading whatever the tier or the layer says', () => {
    for (const layerOn of [false, true]) {
      for (const horoscopeStatus of ['pending', 'ready', 'absent'] as const) {
        expect(slotFor({ glimpseActive: true, layerOn, horoscopeStatus })).toBe('reading')
      }
    }
  })
})

describe('[selectTopSlot] Tides+', () => {
  it('Given a composed reading, should hold the reading', () => {
    expect(slotFor({ isPremium: true, horoscopeStatus: 'ready' })).toBe('reading')
  })

  it('Given the week is still being composed, should hold the slot rather than let the page shift when it lands', () => {
    expect(slotFor({ isPremium: true, horoscopeStatus: 'pending' })).toBe('pending')
  })

  it('Given no reading at all, should hold nothing', () => {
    expect(slotFor({ isPremium: true, horoscopeStatus: 'absent' })).toBe('none')
  })

  it('Given the layer is off, should hold nothing whatever the layer flag reads', () => {
    expect(slotFor({ isPremium: true, horoscopeStatus: 'absent', layerOn: true })).toBe('none')
  })
})

describe('[selectTopSlot] the free tier', () => {
  it('Given the layer is on, should hold the invitation', () => {
    expect(slotFor({ layerOn: true })).toBe('invitation')
  })

  it('Given the layer is off, should hold nothing — there is nothing to invite anyone into', () => {
    expect(slotFor({ layerOn: false })).toBe('none')
  })

  it('Given the layer is on, should invite whatever the horoscope status reads', () => {
    for (const horoscopeStatus of ['pending', 'ready', 'absent'] as const) {
      expect(slotFor({ layerOn: true, horoscopeStatus })).toBe('invitation')
    }
  })
})

describe('[selectTopSlot] the shape of the answer', () => {
  it('Given every input combination, should only ever return one of four values', () => {
    const seen = new Set<TopSlotKind>()
    for (const isPremium of [false, true]) {
      for (const glimpseActive of [false, true]) {
        for (const layerOn of [false, true]) {
          for (const horoscopeStatus of ['pending', 'ready', 'absent'] as const) {
            seen.add(selectTopSlot({ isPremium, glimpseActive, layerOn, horoscopeStatus }))
          }
        }
      }
    }
    expect([...seen].sort()).toEqual(['invitation', 'none', 'pending', 'reading'])
  })
})
