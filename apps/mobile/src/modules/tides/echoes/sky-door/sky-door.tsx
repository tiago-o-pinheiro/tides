import { type ReactNode } from 'react'
import { PlateGroup, usePlatformFeature } from '@tides/ui'
import { useAuth } from '../../../../core/services/auth'
import { astrologyOn } from '../../lib/astrology-on'
import { HoroscopeDoorRow } from './horoscope-door-row'

type SkyDoorProps = {
  onOpen: () => void
  header?: ReactNode
}

export const SkyDoor = ({ onOpen, header }: SkyDoorProps) => {
  const { user } = useAuth()
  const effective = astrologyOn(user, usePlatformFeature('astrology'))
  if (!effective) return null
  return (
    <PlateGroup header={header}>
      <HoroscopeDoorRow onPress={onOpen} />
    </PlateGroup>
  )
}
