import { describe, expect, it, vi } from 'vitest'
import { VOICE_LIMITS } from '@tides/models'

vi.mock('expo-audio', () => ({
  AudioQuality: { MEDIUM: 64 },
  RecordingPresets: {
    HIGH_QUALITY: {
      extension: '.m4a',
      sampleRate: 44100,
      numberOfChannels: 2,
      bitRate: 128000,
      android: { outputFormat: 'mpeg4', audioEncoder: 'aac' },
      ios: { outputFormat: 'aac ', audioQuality: 127 },
    },
  },
}))

import { VOICE_RECORDING_OPTIONS, VOICE_UPLOAD_CONTENT_TYPE } from './recording-options'

describe('[voice recording options]', () => {
  it('Given the server size limit, should record AAC m4a at the bitrate that limit was sized for, in mono', () => {
    expect(VOICE_RECORDING_OPTIONS.bitRate).toBe(VOICE_LIMITS.bitrate)
    expect(VOICE_RECORDING_OPTIONS.numberOfChannels).toBe(1)
    expect(VOICE_RECORDING_OPTIONS.extension).toBe('.m4a')
    expect(VOICE_RECORDING_OPTIONS.android.audioEncoder).toBe('aac')
    expect(VOICE_UPLOAD_CONTENT_TYPE).toBe('audio/mp4')
  })

  it('Given five minutes at that bitrate, should fit under the server body limit', () => {
    const fiveMinutesBytes = (VOICE_LIMITS.bitrate / 8) * VOICE_LIMITS.maxSeconds
    expect(fiveMinutesBytes).toBeLessThan(VOICE_LIMITS.maxBytes)
  })

  it('Given the orb, should keep metering on', () => {
    expect(VOICE_RECORDING_OPTIONS.isMeteringEnabled).toBe(true)
  })
})
