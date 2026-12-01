import Animated from 'react-native-reanimated'
import { sizes } from '@tides/styleguide'
import { Skeleton, SkeletonLine } from '@tides/ui'
import { useReserveCollapse } from './hooks/use-reserve-collapse'
import { styles } from './styles'

type TitleReserveProps = {
  reserving: boolean
  replacedByTitle: boolean
  lineHeight: number
  topGap: number
}

export const TitleReserve = (props: TitleReserveProps) => {
  const style = useReserveCollapse(props)
  return (
    <Animated.View
      style={[styles.reserve, style]}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Skeleton breathing={props.reserving}>
        <SkeletonLine lineHeight={props.lineHeight} width={sizes.skeleton.titleWidth} />
      </Skeleton>
    </Animated.View>
  )
}
