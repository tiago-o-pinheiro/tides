import { StyleSheet, View } from 'react-native'
import { type TimeOfDay } from '@tides/astro'
import { type Models } from '@tides/models'
import { ComposerSurface } from '../composer-surface'
import { useClosingLatch } from '../hooks/use-closing-latch'
import { useEntryFlowMotion } from '../hooks/use-entry-flow-motion'
import { type useDaySurfaceStack } from '../hooks/use-day-surface-stack'
import { DaySurfacePages } from './day-surface'

type RootSurfaceProps = {
  stack: ReturnType<typeof useDaySurfaceStack>
  active: boolean
  readOnly: boolean
  timeOfDay: TimeOfDay
  onOpenPaywall?: () => void
  onOpenSupport: () => void
  onDreamSaved?: (dream: Models.DreamEntry) => void
}

export const RootSurface = ({ stack, active, readOnly, timeOfDay, ...props }: RootSurfaceProps) => {
  const open = stack.pages.length > 0
  const pages = useClosingLatch(open ? stack.pages : null, open)
  const motion = useEntryFlowMotion(open)
  if (!motion.mounted) return null
  return (
    <View
      style={StyleSheet.absoluteFill}
      pointerEvents={open && active ? 'auto' : 'none'}
      accessibilityElementsHidden={!open || !active}
      importantForAccessibility={open && active ? 'auto' : 'no-hide-descendants'}
    >
      <ComposerSurface timeOfDay={timeOfDay} openProgress={motion.openProgress} enters={false} phaseKey={stack.origin}>
        <DaySurfacePages
          {...props}
          stack={{ ...stack, pages: pages ?? [] }}
          open={open && active}
          openProgress={motion.openProgress}
          readOnly={readOnly}
          origin="reopened"
          safetyConcern={false}
        />
      </ComposerSurface>
    </View>
  )
}
