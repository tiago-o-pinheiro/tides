import { VIEWS } from '../../core/routing/views'
import { PeriodControl, rangeOptions, usePeriodChoice } from '../../ui/period-control'
import { ViewHeader } from '../../ui/view-header'
import { ActivationPlate } from './activation-plate'
import { DEFAULT_GROWTH_RANGE, GROWTH_RANGES, GROWTH_RANGE_KEY } from './growth-ranges'
import { GrowthTiles } from './growth-tiles'
import { LanguagePlate } from './language-plate'
import { SignInPlate } from './sign-in-plate'
import { SignupsPlate } from './signups-plate'
import './growth.css'

export const GrowthView = () => {
  const [range, setRange] = usePeriodChoice(GROWTH_RANGE_KEY, GROWTH_RANGES, DEFAULT_GROWTH_RANGE)

  return (
    <>
      <ViewHeader
        title={VIEWS.growth.label}
        question={VIEWS.growth.question}
        slot={
          <PeriodControl
            label="Period"
            options={rangeOptions(GROWTH_RANGES)}
            value={range}
            onChange={setRange}
          />
        }
      />
      <div className="view-body">
        <GrowthTiles range={range} />
        <div className="plate-grid">
          <SignupsPlate range={range} />
          <div className="growth__side">
            <SignInPlate range={range} />
            <LanguagePlate range={range} />
          </div>
        </div>
        <ActivationPlate range={range} />
      </div>
    </>
  )
}
