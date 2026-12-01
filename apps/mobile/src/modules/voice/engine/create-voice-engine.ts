import * as Crypto from 'expo-crypto'
import { type SupportedLocale } from '@tides/translations'
import { deleteRecording } from '../lib/recordings-directory'
import { serverLocaleFor } from '../lib/speech-locale'
import { uploadRecording } from '../voice.api'
import { type VoiceEngine, type VoiceEngineEvents } from '../voice.types'
import { createAppStateForeground } from './app-state-foreground'
import { createCloudEngine } from './cloud-engine'
import { createExpoRecorderPort } from './expo-recorder-port'

export const createVoiceEngine = (locale: SupportedLocale, events: VoiceEngineEvents): VoiceEngine =>
  createCloudEngine({
    recorder: createExpoRecorderPort(),
    upload: uploadRecording,
    deleteFile: deleteRecording,
    newIdempotencyKey: () => Crypto.randomUUID(),
    locale: serverLocaleFor(locale),
    events,
    foreground: createAppStateForeground(),
  })
