import { VIEWS } from '../../core/routing/views'
import { PeriodControl, rangeOptions, usePeriodChoice } from '../../ui/period-control'
import { ViewHeader } from '../../ui/view-header'
import { AwarenessPlate } from './awareness-plate'
import { DepthPlate } from './depth-plate'
import { DreamsPlate } from './dreams-plate'
import { DEFAULT_ENGAGEMENT_RANGE, ENGAGEMENT_RANGES, ENGAGEMENT_RANGE_KEY } from './engagement-ranges'
import { EngagementTiles } from './engagement-tiles'
import { EssaysPlate } from './essays-plate'
import { QuestionSetsPlate } from './question-sets-plate'
import { RhythmPlate } from './rhythm-plate'
import { WrittenPlate } from './written-plate'

export const EngagementView = () => {
  const [range, setRange] = usePeriodChoice(ENGAGEMENT_RANGE_KEY, ENGAGEMENT_RANGES, DEFAULT_ENGAGEMENT_RANGE)

  return (
    <>
      <ViewHeader
        title={VIEWS.engagement.label}
        question={VIEWS.engagement.question}
        slot={
          <PeriodControl
            label="Period"
            options={rangeOptions(ENGAGEMENT_RANGES)}
            value={range}
            onChange={setRange}
          />
        }
      />
      <div className="view-body">
        <EngagementTiles range={range} />
        <div className="plate-grid">
          <DepthPlate range={range} />
          <RhythmPlate range={range} />
        </div>
        <div className="plate-grid">
          <WrittenPlate range={range} />
          <DreamsPlate range={range} />
        </div>
        <div className="plate-grid">
          <AwarenessPlate range={range} />
        </div>
        <div className="plate-grid plate-grid--top">
          <EssaysPlate range={range} />
          <QuestionSetsPlate range={range} />
        </div>
      </div>
    </>
  )
}
