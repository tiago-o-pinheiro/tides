import { VIEWS } from '../../core/routing/views'
import { PeriodControl, usePeriodChoice } from '../../ui/period-control'
import { ViewHeader } from '../../ui/view-header'
import { CohortGrid } from './cohort-grid'
import { ExactDaysPlate } from './exact-days-plate'
import { RetentionCurves } from './retention-curves'
import { RetentionTiles } from './retention-tiles'
import {
  DEFAULT_RETENTION_WEEKS,
  RETENTION_WEEKS,
  RETENTION_WEEKS_KEY,
  RETENTION_WEEK_OPTIONS,
} from './retention-weeks'

export const RetentionView = () => {
  const [weeks, setWeeks] = usePeriodChoice(RETENTION_WEEKS_KEY, RETENTION_WEEKS, DEFAULT_RETENTION_WEEKS)

  return (
    <>
      <ViewHeader
        title={VIEWS.retention.label}
        question={VIEWS.retention.question}
        slot={
          <PeriodControl label="Cohort weeks" options={RETENTION_WEEK_OPTIONS} value={weeks} onChange={setWeeks} />
        }
      />
      <div className="view-body">
        <RetentionTiles />
        <CohortGrid weeks={weeks} />
        <div className="plate-grid plate-grid--top">
          <RetentionCurves weeks={weeks} />
          <ExactDaysPlate weeks={weeks} />
        </div>
      </div>
    </>
  )
}
