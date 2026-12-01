import { Platform } from 'react-native'
import { usePlatformFeature } from '@tides/ui'
import { useAuth } from '../../../../core/services/auth'
import { astrologyOn } from '../../lib/astrology-on'
import { AstrologyOfferCard } from '../astrology-offer-card'
import { sectionMotion } from '../section-motion'
import { type SectionMotionProps } from '../section-motion.types'
import { SkyBox } from '../sky-box'

type SkySlotProps = SectionMotionProps & {
  patternPresent: boolean
  onOpenSky: () => void
  onOpenAstrologySettings: () => void
}

export const SkySlot = ({ patternPresent, onOpenSky, onOpenAstrologySettings, entering, layout }: SkySlotProps) => {
  const { user } = useAuth()
  const astrologyEffective = astrologyOn(user, usePlatformFeature('astrology'))
  if (astrologyEffective) return <SkyBox onOpen={onOpenSky} entering={entering} layout={layout} />
  if (Platform.OS !== 'android') return null

  return (
    <AstrologyOfferCard
      patternPresent={patternPresent}
      onOpenAstrology={onOpenAstrologySettings}
      motion={sectionMotion({ entering, layout })}
    />
  )
}
