import Animated from 'react-native-reanimated'
import { BoxHeader } from '@tides/ui'
import { useTranslate } from '../../../language'
import { sectionMotion } from '../section-motion'
import { type SectionMotionProps } from '../section-motion.types'
import { SkyDoor } from '../sky-door/sky-door'

type SkyBoxProps = SectionMotionProps & {
  onOpen: () => void
}

export const SkyBox = ({ onOpen, entering, layout }: SkyBoxProps) => {
  const t = useTranslate()

  return (
    <Animated.View {...sectionMotion({ entering, layout })}>
      <SkyDoor onOpen={onOpen} header={<BoxHeader title={t('echoes.sky.title')} />} />
    </Animated.View>
  )
}
