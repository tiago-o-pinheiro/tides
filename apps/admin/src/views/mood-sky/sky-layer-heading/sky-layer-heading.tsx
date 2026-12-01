import { useQuery } from '@tides/react-kit'
import { formatCount } from '../../../core/format'
import { adminQueries } from '../../../core/queries'
import type { ExplorationChoice } from '../mood-sky-choices'
import './sky-layer-heading.css'

interface SkyLayerHeadingProps {
  choice: ExplorationChoice
}

export const SkyLayerHeading = ({ choice }: SkyLayerHeadingProps) => {
  const { data } = useQuery(adminQueries.exploration(choice))
  const eligible = data?.current.signEligibleUsers ?? null
  const people = data?.current.distinctUsers ?? null

  return (
    <header className="sky-layer-heading">
      <h2 className="t-subheading">The sky layer</h2>
      <p className="view-note">
        Opt-in and Android only.
        {eligible !== null && people !== null &&
          ` ${formatCount(eligible)} of the ${formatCount(people)} ${people === 1 ? 'person has' : 'people have'} an eligible chart.`}
      </p>
    </header>
  )
}
