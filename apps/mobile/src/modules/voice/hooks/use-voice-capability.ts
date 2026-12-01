import { useAuth } from '../../../core/services/auth'
import { decideVoiceCapability } from '../lib/voice-capability'
import { type VoiceCapability } from '../voice.types'

export const useVoiceCapability = (): VoiceCapability => {
  const { user } = useAuth()
  return decideVoiceCapability({
    online: null,
    aiReflectionsEnabled: user?.aiReflectionsEnabled === true,
    cloudEnabledByServer: user?.voiceTranscribeEnabled === true,
  })
}
