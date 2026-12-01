import { Button, QuietAction } from '@tides/ui'
import { useTranslate } from '../../../../language'
import { type VoicePanelAction } from '../lib/voice-panel-view'

type VoiceNoticeActionsProps = {
  actions: readonly VoicePanelAction[]
  onSettings: () => void
  onRetry: () => void
  onWrite: () => void
}

export const VoiceNoticeActions = ({ actions, onSettings, onRetry, onWrite }: VoiceNoticeActionsProps) => {
  const t = useTranslate()

  return (
    <>
      {actions.includes('settings') ? (
        <Button variant="secondary" label={t('voice.action.settings')} onPress={onSettings} />
      ) : null}
      {actions.includes('retry') ? (
        <Button variant="secondary" label={t('voice.error.retry')} onPress={onRetry} />
      ) : null}
      {actions.includes('write') ? <QuietAction label={t('voice.action.write')} onPress={onWrite} /> : null}
    </>
  )
}
