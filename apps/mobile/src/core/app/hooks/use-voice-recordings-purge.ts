import { useEffect } from 'react'
import { purgeVoiceRecordings } from '../../../modules/voice'

export const useVoiceRecordingsPurge = (): void => {
  useEffect(() => {
    void purgeVoiceRecordings()
  }, [])
}
