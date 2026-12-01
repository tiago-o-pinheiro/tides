import { AwarenessIntroPopup } from '../awareness-intro-popup'
import { useAwarenessIntroAnswer } from '../../hooks/use-awareness-intro-answer'

type AwarenessIntroHostProps = {
  visible: boolean
  onClose: () => void
  onGranted?: (() => void) | undefined
}

export const AwarenessIntroHost = ({ visible, onClose, onGranted }: AwarenessIntroHostProps) => {
  const { granting, failed, turnOn, skip } = useAwarenessIntroAnswer({ onDone: onClose, onGranted })

  return (
    <AwarenessIntroPopup
      visible={visible}
      granting={granting}
      failed={failed}
      onTurnOn={() => void turnOn()}
      onSkip={skip}
    />
  )
}
