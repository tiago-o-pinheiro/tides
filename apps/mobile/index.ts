import * as Sentry from '@sentry/react-native'
import { createElement } from 'react'
import { registerRootComponent } from 'expo'
import { Platform } from 'react-native'
import * as SplashScreen from 'expo-splash-screen'
import { duration } from '@tides/styleguide'
import { App } from './src/core/app/App'
import { RootErrorBoundary } from './src/core/app/root-error-boundary'
import { ThemeHost, resolveInitialTheme } from './src/core/app/theme-host'
import { scrubBreadcrumb, scrubEvent } from './src/core/app/sentry-scrub'
import { registerTidesWidgetTaskHandler } from './src/modules/widget'

if (resolveInitialTheme().scheme === 'light') {
  SplashScreen.setOptions({ fade: true, duration: duration.slow })
}

if (Platform.OS === 'android') {
  registerTidesWidgetTaskHandler()
}

// Stay inert if DSN is missing — Sentry v8 crashes the bundle init
// when enabled:true + dsn:undefined.
const sentryDsn = process.env.EXPO_PUBLIC_SENTRY_DSN
Sentry.init({
  dsn: sentryDsn,
  enabled: !__DEV__ && typeof sentryDsn === 'string' && sentryDsn.length > 0,
  tracesSampleRate: 0.2,
  // Defense-in-depth: never attach IP / cookies / request bodies to events.
  // This is the SDK default, but a reflective journal carries private prose —
  // pin it explicitly so an SDK upgrade can't quietly flip it on.
  sendDefaultPii: false,
  beforeBreadcrumb: scrubBreadcrumb,
  beforeSend: scrubEvent,
})

const RootApp = () =>
  createElement(ThemeHost, null, createElement(RootErrorBoundary, null, createElement(App)))

registerRootComponent(Sentry.wrap(RootApp))
