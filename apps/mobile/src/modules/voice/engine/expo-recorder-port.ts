import { AudioModule, requestRecordingPermissionsAsync, setAudioModeAsync } from 'expo-audio'
import { moveIntoVoiceDirectory } from '../lib/recordings-directory'
import { VOICE_RECORDING_OPTIONS } from '../lib/recording-options'
import { type RecorderPort } from './cloud-engine'

export const createExpoRecorderPort = (): RecorderPort => {
  const recorder = new AudioModule.AudioRecorder(VOICE_RECORDING_OPTIONS)
  let recordingUri: string | null = null

  return {
    requestPermission: async () => (await requestRecordingPermissionsAsync()).granted,
    prepare: async () => {
      await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true })
      await recorder.prepareToRecordAsync(VOICE_RECORDING_OPTIONS)
      recordingUri = recorder.uri || null
    },
    start: () => recorder.record(),
    stop: async () => {
      const recorded = recordingUri ?? (recorder.uri || null)
      const durationMs = recorder.getStatus().durationMillis
      await recorder.stop()
      return { uri: recorded ? await moveIntoVoiceDirectory(recorded) : null, durationMs }
    },
    recordingUri: () => recordingUri,
    readMetering: () => recorder.getStatus().metering ?? null,
    readElapsedMs: () => recorder.getStatus().durationMillis,
    release: async () => {
      await setAudioModeAsync({ allowsRecording: false })
      recorder.release()
    },
  }
}
