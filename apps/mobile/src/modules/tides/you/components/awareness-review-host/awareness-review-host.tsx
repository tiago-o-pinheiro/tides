import { useCallback, useEffect } from 'react'
import { BackHandler, StyleSheet } from 'react-native'
import Animated from 'react-native-reanimated'
import { type TimeOfDay } from '@tides/astro'
import { byScheme, useTheme } from '@tides/ui/theme'
import { useSurfaceTransition } from '../../../../../common/hooks/use-surface-transition'
import { AwarenessReviewView } from '../../views/AwarenessReview.view'

type AwarenessReviewHostProps = {
  open: boolean
  onClose: () => void
  timeOfDay?: TimeOfDay
}

export const AwarenessReviewHost = ({ open, onClose, timeOfDay }: AwarenessReviewHostProps) => {
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  const noop = useCallback(() => {}, [])
  const { mounted, surfaceStyle } = useSurfaceTransition({ open, onClosed: noop })

  useEffect(() => {
    if (!open) return
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      onClose()
      return true
    })
    return () => subscription.remove()
  }, [open, onClose])

  if (!mounted) return null

  return (
    <Animated.View style={[styles.host, surfaceStyle]}>
      <AwarenessReviewView onBack={onClose} {...(timeOfDay ? { timeOfDay } : {})} />
    </Animated.View>
  )
}

const stylesFor = byScheme((colors) => StyleSheet.create({
  host: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.background.base,
    zIndex: 6,
  },
}))
