import { type Dispatch, type SetStateAction, useCallback, useRef, useState } from 'react'
import { prepareShareFile, presentShareSheet, type ShareCanvasCapture } from '../share-file'
import { type SharePhase } from './use-share-phase'

type UseShareCaptureArgs = {
  phase: SharePhase
  setPhase: Dispatch<SetStateAction<SharePhase>>
  fontsReady: boolean
}

export const useShareCapture = ({ phase, setPhase, fontsReady }: UseShareCaptureArgs) => {
  const canvasRef = useRef<ShareCanvasCapture>(null)
  const settledRef = useRef(false)
  const [settled, setSettled] = useState(false)
  const phaseRef = useRef(phase)
  phaseRef.current = phase

  const handleSettleChange = useCallback((nextSettled: boolean) => {
    settledRef.current = nextSettled
    setSettled(nextSettled)
  }, [])

  const handleShare = useCallback(async () => {
    if (phaseRef.current === 'preparing') return
    if (!fontsReady || !settledRef.current) return

    setPhase('preparing')
    const uri = await prepareShareFile(canvasRef.current)
    if (uri === null) {
      setPhase('failed')
      return
    }
    // Stay 'preparing' through the present stage too, not just capture — the
    // reentrancy guard above only blocks while this is true. Returning to
    // 'idle' before presentShareSheet settles lets a second tap re-enter,
    // rewrite the constant-path file, and delete it out from under this
    // flow's still-open share sheet.
    await presentShareSheet(uri)
    setPhase('idle')
  }, [fontsReady, setPhase])

  return { canvasRef, settled, handleSettleChange, handleShare } as const
}
