import { type VoiceError } from './voice.types'

export class VoiceUploadError extends Error {
  readonly kind: VoiceError

  constructor(kind: VoiceError) {
    super(kind)
    this.name = 'VoiceUploadError'
    this.kind = kind
  }
}
