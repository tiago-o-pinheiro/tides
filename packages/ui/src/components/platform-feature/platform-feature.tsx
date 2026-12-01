import { type ReactNode } from 'react'
import { type PlatformFeatureName } from '@tides/models'
import { usePlatformFeature } from '../../hooks/use-platform-feature'

type PlatformFeatureProps = {
  name: PlatformFeatureName
  children: ReactNode
}

export const PlatformFeature = ({ name, children }: PlatformFeatureProps) => {
  const available = usePlatformFeature(name)
  return available ? <>{children}</> : null
}
