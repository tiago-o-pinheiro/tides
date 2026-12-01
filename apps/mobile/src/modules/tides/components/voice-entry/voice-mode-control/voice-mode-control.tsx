import { InputModeControl, type InputMode } from '@tides/ui'
import { useTranslate } from '../../../../language'

type VoiceModeControlProps = {
  mode: InputMode
  onChange: (next: InputMode) => void
}

export const VoiceModeControl = ({ mode, onChange }: VoiceModeControlProps) => {
  const t = useTranslate()

  return (
    <InputModeControl
      value={mode}
      onChange={onChange}
      labels={{ write: t('voice.mode.write'), speak: t('voice.mode.speak') }}
      accessibilityLabel={t('voice.mode.a11y')}
    />
  )
}
