import { Gesture, type NativeGesture } from 'react-native-gesture-handler'
import {
  runOnJS,
  useSharedValue,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated'
import { duration, easing, spacing } from '@tides/styleguide'

const DRAG_ACTIVATION_OFFSET = 10
const DRAG_RELEASE_DISTANCE = spacing[14]
const DRAG_RELEASE_VELOCITY = 800

type UseModalDragDismissArgs = {
  dragY: SharedValue<number>
  reducedMotion: boolean
  onDismiss: () => void
  enabled?: SharedValue<boolean>
  simultaneousWith?: NativeGesture
  releaseDistance?: number
}

export const useModalDragDismiss = ({
  dragY,
  reducedMotion,
  onDismiss,
  enabled,
  simultaneousWith,
  releaseDistance = DRAG_RELEASE_DISTANCE,
}: UseModalDragDismissArgs) => {
  const enabledWhenTouchBegan = useSharedValue(true)

  const dragGesture = Gesture.Pan()
    .activeOffsetY(DRAG_ACTIVATION_OFFSET)
    .onBegin(() => {
      'worklet'
      enabledWhenTouchBegan.value = enabled === undefined || enabled.value
    })
    .onUpdate((event) => {
      'worklet'
      if (!enabledWhenTouchBegan.value) return
      if (reducedMotion) return
      dragY.value = Math.max(event.translationY, 0)
    })
    .onEnd((event) => {
      'worklet'
      if (!enabledWhenTouchBegan.value) return
      if (
        event.translationY > releaseDistance ||
        event.velocityY > DRAG_RELEASE_VELOCITY
      ) {
        runOnJS(onDismiss)()
        return
      }
      dragY.value = withTiming(0, {
        duration: duration.gentle,
        easing: easing.easeInOut,
      })
    })

  if (simultaneousWith !== undefined) {
    dragGesture.simultaneousWithExternalGesture(simultaneousWith)
  }

  return dragGesture
}
