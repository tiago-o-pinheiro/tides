import { useEffect, useRef } from 'react'
import * as Linking from 'expo-linking'

let initialUrlConsumed = false

type DeepLinkHostHandler = (host: string | null) => void

const parseHost = (url: string): string | null => {
  try {
    return Linking.parse(url).hostname
  } catch {
    return null
  }
}

export const useDeepLink = (onHost: DeepLinkHostHandler): void => {
  const onHostRef = useRef(onHost)
  useEffect(() => {
    onHostRef.current = onHost
  })

  useEffect(() => {
    const subscription = Linking.addEventListener('url', (event) => {
      onHostRef.current(parseHost(event.url))
    })

    if (!initialUrlConsumed) {
      initialUrlConsumed = true
      void Linking.getInitialURL().then((url) => {
        if (url === null) return
        onHostRef.current(parseHost(url))
      })
    }

    return () => {
      subscription.remove()
    }
  }, [])
}
