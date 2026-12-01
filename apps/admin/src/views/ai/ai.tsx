import { VIEWS } from '../../core/routing/views'
import { PeriodControl, rangeOptions, usePeriodChoice } from '../../ui/period-control'
import { ViewHeader } from '../../ui/view-header'
import { AiTiles } from './ai-tiles'
import { AI_RANGES, AI_RANGE_KEY, DEFAULT_AI_RANGE } from './ai-ranges'
import { CallsPlate } from './calls-plate'
import { FallbackPlate } from './fallback-plate'
import { ProjectionPlate } from './projection-plate'
import { SpendPlate } from './spend-plate'

export const AiView = () => {
  const [range, setRange] = usePeriodChoice(AI_RANGE_KEY, AI_RANGES, DEFAULT_AI_RANGE)

  return (
    <>
      <ViewHeader
        title={VIEWS.ai.label}
        question={VIEWS.ai.question}
        slot={<PeriodControl label="Period" options={rangeOptions(AI_RANGES)} value={range} onChange={setRange} />}
      />
      <div className="view-body">
        <AiTiles range={range} />
        <div className="plate-grid">
          <CallsPlate range={range} />
          <FallbackPlate range={range} />
        </div>
        <div className="plate-grid">
          <SpendPlate range={range} />
          <ProjectionPlate />
        </div>
      </div>
    </>
  )
}
