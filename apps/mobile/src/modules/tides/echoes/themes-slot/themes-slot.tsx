import { type Models } from '@tides/models'
import { EcosState } from '../ecos-states'
import { type SectionMotionProps } from '../section-motion.types'
import { ThemesBox } from '../themes-box'

type ThemesSlotProps = SectionMotionProps & {
  overview: Models.EchoesOverview | null
  isFirstLoad: boolean
  hasFailed: boolean
  firstDay: boolean
  onOpenLabel: (label: Models.LabelSummary) => void
  onRetry: () => void
}

export const ThemesSlot = ({
  overview,
  isFirstLoad,
  hasFailed,
  firstDay,
  onOpenLabel,
  onRetry,
  entering,
  layout,
}: ThemesSlotProps) => {
  if (isFirstLoad) return <EcosState kind="loading" />
  if (hasFailed) return <EcosState kind="error" onRetry={onRetry} />
  if (overview === null) return null

  return <ThemesBox overview={overview} firstDay={firstDay} onOpenLabel={onOpenLabel} entering={entering} layout={layout} />
}
