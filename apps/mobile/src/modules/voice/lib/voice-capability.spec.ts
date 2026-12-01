import { describe, expect, it } from 'vitest'
import { decideVoiceCapability, type VoiceCapabilityInputs } from './voice-capability'

const inputs = (overrides: Partial<VoiceCapabilityInputs> = {}): VoiceCapabilityInputs => ({
  online: true,
  aiReflectionsEnabled: true,
  cloudEnabledByServer: true,
  ...overrides,
})

describe('[decideVoiceCapability]', () => {
  it('Given everything allowed, should use the cloud', () => {
    expect(decideVoiceCapability(inputs())).toBe('cloud')
  })

  it('Given the network state unknown, should still offer the cloud', () => {
    expect(decideVoiceCapability(inputs({ online: null }))).toBe('cloud')
  })

  it('Given the phone offline, should hide Speak', () => {
    expect(decideVoiceCapability(inputs({ online: false }))).toBe('none')
  })

  it('Given AI reflections switched off, should never offer the cloud', () => {
    expect(decideVoiceCapability(inputs({ aiReflectionsEnabled: false }))).toBe('none')
  })

  it('Given the server flag off for this person, should never offer the cloud', () => {
    expect(decideVoiceCapability(inputs({ cloudEnabledByServer: false }))).toBe('none')
  })
})
