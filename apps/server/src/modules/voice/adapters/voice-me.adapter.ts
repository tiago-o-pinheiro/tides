import { voiceConfig, voiceTranscribeReaches } from '../../../services/voice/voice-config'

export const voiceMeFields = (user: {
  email: string
}): { voiceTranscribeEnabled: boolean } => ({
  voiceTranscribeEnabled: voiceTranscribeReaches(voiceConfig.mode(), user.email),
})
