import { useCallback, useEffect, useRef } from 'react'
import { AppState } from 'react-native'
import { type ComposerExit } from '../lib/composer-seed'

type UseBackgroundDraftKeepArgs = {
  exit: ComposerExit
  keep: () => void
}

export const useBackgroundDraftKeep = ({ exit, keep }: UseBackgroundDraftKeepArgs) => {
  const latest = useRef({ exit, keep })
  latest.current = { exit, keep }
  const keptOnBackground = useRef(false)

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state !== 'background' || latest.current.exit !== 'keep') return
      latest.current.keep()
      keptOnBackground.current = true
    })
    return () => subscription.remove()
  }, [])

  const wasKeptOnBackground = useCallback(() => keptOnBackground.current, [])

  return { wasKeptOnBackground } as const
}
