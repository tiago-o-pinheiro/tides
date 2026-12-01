import { useCallback, useState } from 'react'
import { Linking, Platform } from 'react-native'
import * as WebBrowser from 'expo-web-browser'
import * as Sentry from '@sentry/react-native'

let hasReportedUnopenableDocument = false

const reportUnopenableDocument = (
  url: string,
  browserError: unknown,
  linkingError: unknown,
): void => {
  if (hasReportedUnopenableDocument) return
  hasReportedUnopenableDocument = true

  Sentry.captureMessage(
    'Legal document could not be opened in-app or by the system browser',
    {
      level: 'error',
      tags: {
        operation: 'open-legal-document',
        platform: Platform.OS,
        url,
      },
      extra: {
        browserError: String(browserError),
        linkingError: String(linkingError),
      },
    },
  )
}

export const useOpenDocument = () => {
  const [failedToOpen, setFailedToOpen] = useState(false)

  const openDocument = useCallback((url: string) => {
    void (async () => {
      try {
        await WebBrowser.openBrowserAsync(url)
        return
      } catch (browserError) {
        try {
          await Linking.openURL(url)
          return
        } catch (linkingError) {
          reportUnopenableDocument(url, browserError, linkingError)
          setFailedToOpen(true)
        }
      }
    })()
  }, [])

  return { failedToOpen, openDocument } as const
}
