import { useCallback, useEffect } from 'react'
import { BackHandler, StyleSheet } from 'react-native'
import Animated from 'react-native-reanimated'
import { type TimeOfDay } from '@tides/astro'
import { PlatformFeature } from '@tides/ui'
import { YouView } from '../../views/You.view'
import { useAwarenessReviewRoute } from '../../hooks/use-awareness-review-route'
import { useNatalSkyRoute } from '../../hooks/use-natal-sky-route'
import { useSurfaceTransition } from '../../../../../common/hooks/use-surface-transition'
import { AwarenessReviewHost } from '../awareness-review-host'
import { NatalSkyHost } from '../natal-sky-host'
import { RecedingShell } from '../receding-shell'
import { byScheme, useTheme } from '@tides/ui/theme'

type YouScreenHostProps = {
  open: boolean
  onClose: () => void
  onOpenSettings: () => void
  onOpenSupport?: () => void
  supportActive?: boolean
  timeOfDay?: TimeOfDay
  receded?: boolean
}

export const YouScreenHost = ({
  open,
  onClose,
  onOpenSettings,
  onOpenSupport,
  supportActive = false,
  timeOfDay,
  receded = false,
}: YouScreenHostProps) => {
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  const noop = useCallback(() => {}, [])
  const { mounted, surfaceStyle } = useSurfaceTransition({ open, onClosed: noop })
  const natalSky = useNatalSkyRoute(open)
  const awarenessReview = useAwarenessReviewRoute(open)
  const covered = receded || natalSky.open || awarenessReview.open

  // A surface standing over You owns the back press; leaning on registration
  // order to decide that would break the day either effect re-subscribes.
  useEffect(() => {
    if (!open || covered) return
    const subscription = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        onClose()
        return true
      },
    )
    return () => subscription.remove()
  }, [open, covered, onClose])

  if (!mounted) return null

  return (
    <Animated.View style={[styles.host, surfaceStyle]}>
      <RecedingShell receded={covered} dimOpacity>
        <YouView
          onBack={onClose}
          onOpenSettings={onOpenSettings}
          onOpenNatalSky={natalSky.openSky}
          onOpenAwareness={awarenessReview.openReview}
          supportActive={supportActive}
          {...(onOpenSupport ? { onOpenSupport } : {})}
          {...(timeOfDay ? { timeOfDay } : {})}
        />
      </RecedingShell>

      <PlatformFeature name="astrology">
        <NatalSkyHost
          open={natalSky.open}
          onClose={natalSky.closeSky}
          {...(timeOfDay ? { timeOfDay } : {})}
        />
      </PlatformFeature>

      <AwarenessReviewHost
        open={awarenessReview.open}
        onClose={awarenessReview.closeReview}
        {...(timeOfDay ? { timeOfDay } : {})}
      />
    </Animated.View>
  )
}

const stylesFor = byScheme((colors) => StyleSheet.create({
  host: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.background.base,
    zIndex: 5,
  },
}))
