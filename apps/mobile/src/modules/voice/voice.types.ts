export type VoiceCapability = 'cloud' | 'none'

export type VoiceStatus = 'idle' | 'listening' | 'transcribing' | 'done' | 'error'

export type VoiceError =
  | 'permission-denied'
  | 'offline'
  | 'daily-cap'
  | 'too-long'
  | 'ai-off'
  | 'flag-off'
  | 'provider'

export type VoiceSessionState = {
  session: number
  status: VoiceStatus
  text: string
  error: VoiceError | null
  canRetry: boolean
  reachedLimit: boolean
}

export type VoiceEngineEvents = {
  onPermissionPending: (pending: boolean) => void
  onListening: () => void
  onLevel: (level: number) => void
  onFinal: (text: string) => void
  onTranscribing: () => void
  onLimitReached: () => void
  onError: (error: VoiceError, canRetry: boolean) => void
}

export type VoiceEngine = {
  start: () => Promise<void>
  stop: () => Promise<void>
  cancel: () => Promise<void>
  retry: () => Promise<void>
}
