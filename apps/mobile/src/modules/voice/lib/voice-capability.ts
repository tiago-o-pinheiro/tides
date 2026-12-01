import { type VoiceCapability } from '../voice.types'

export type VoiceCapabilityInputs = {
  online: boolean | null
  aiReflectionsEnabled: boolean
  cloudEnabledByServer: boolean
}

export const decideVoiceCapability = (inputs: VoiceCapabilityInputs): VoiceCapability =>
  inputs.cloudEnabledByServer && inputs.aiReflectionsEnabled && inputs.online !== false ? 'cloud' : 'none'
