import { AudioQuality, RecordingPresets, type RecordingOptions } from 'expo-audio'
import { VOICE_LIMITS } from '@tides/models'

const SPEECH_SAMPLE_RATE = 16_000

export const VOICE_RECORDING_OPTIONS: RecordingOptions = {
  ...RecordingPresets.HIGH_QUALITY,
  isMeteringEnabled: true,
  sampleRate: SPEECH_SAMPLE_RATE,
  numberOfChannels: 1,
  bitRate: VOICE_LIMITS.bitrate,
  ios: { ...RecordingPresets.HIGH_QUALITY.ios, audioQuality: AudioQuality.MEDIUM },
}

export const VOICE_UPLOAD_CONTENT_TYPE = 'audio/mp4'
