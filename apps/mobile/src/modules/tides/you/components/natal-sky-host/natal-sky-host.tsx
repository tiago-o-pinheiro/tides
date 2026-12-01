import { useCallback, useEffect } from 'react'
import { BackHandler, StyleSheet } from 'react-native'
import Animated from 'react-native-reanimated'
import { type TimeOfDay } from '@tides/astro'
import { NatalSkyView } from '../../views/NatalSky.view'
import { useSurfaceTransition } from '../../../../../common/hooks/use-surface-transition'
import { byScheme, useTheme } from '@tides/ui/theme'

type NatalSkyHostProps = {
  open: boolean
  onClose: () => void
  timeOfDay?: TimeOfDay
}

export const NatalSkyHost = ({ open, onClose, timeOfDay }: NatalSkyHostProps) => {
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
      <NatalSkyView onBack={onClose} {...(timeOfDay ? { timeOfDay } : {})} />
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
