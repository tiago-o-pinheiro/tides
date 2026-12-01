import { useCallback, useEffect } from 'react'
import { BackHandler, StyleSheet } from 'react-native'
import Animated from 'react-native-reanimated'
import { PaywallView } from '../views/Paywall.view'
import { usePaywallTransition } from '../hooks/use-paywall-transition'
import { byScheme, useTheme } from '@tides/ui/theme'

type PaywallHostProps = {
  open: boolean
  onClose: () => void
}

export const PaywallHost = ({ open, onClose }: PaywallHostProps) => {
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  const noop = useCallback(() => {}, [])
  const { mounted, style } = usePaywallTransition({ open, onClosed: noop })

  useEffect(() => {
    if (!open) return
    const subscription = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        onClose()
        return true
      },
    )
    return () => subscription.remove()
  }, [open, onClose])

  if (!mounted) return null

  return (
    <Animated.View style={[styles.host, style]}>
      <PaywallView onClose={onClose} />
    </Animated.View>
  )
}

const stylesFor = byScheme((colors) => StyleSheet.create({
  host: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.background.base,
    zIndex: 20,
  },
}))
