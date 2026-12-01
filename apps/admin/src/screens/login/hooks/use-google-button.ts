import { useEffect, useRef } from 'react'
import { env } from '../../../core/env'

interface UseGoogleButtonArgs {
  onCredential: (idToken: string) => void
  enabled: boolean
}

export const useGoogleButton = ({ onCredential, enabled }: UseGoogleButtonArgs) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const callbackRef = useRef(onCredential)
  callbackRef.current = onCredential

  useEffect(() => {
    if (!enabled) return
    let cancelled = false

    const tryInit = () => {
      if (cancelled) return
      const gis = window.google?.accounts.id
      const container = containerRef.current
      if (!gis || !container) {
        window.setTimeout(tryInit, 120)
        return
      }
      gis.initialize({
        client_id: env.googleClientId,
        callback: (response) => callbackRef.current(response.credential),
        auto_select: false,
        cancel_on_tap_outside: true,
        context: 'signin',
      })
      container.replaceChildren()
      gis.renderButton(container, {
        type: 'standard',
        theme: 'filled_black',
        size: 'large',
        text: 'continue_with',
        shape: 'rectangular',
        logo_alignment: 'left',
        width: 296,
      })
    }

    tryInit()
    return () => {
      cancelled = true
    }
  }, [enabled])

  return { containerRef } as const
}
