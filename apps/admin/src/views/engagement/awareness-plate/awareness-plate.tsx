import type { Models } from '@tides/models'
import { useQuery } from '@tides/react-kit'
import { isFlagOff } from '../../../core/flag-state'
import { countNoun, formatCount } from '../../../core/format'
import { adminQueries } from '../../../core/queries'
import { useReportSync } from '../../../core/sync/use-report-sync'
import { BarSeries } from '../../../ui/bar-series'
import { ChartPanel } from '../../../ui/chart-panel'
import { FeatureOffNote } from '../../../ui/feature-off-note'
import { rangeText } from '../../../ui/period-control'
import { PlateStat } from '../../../ui/plate-stat'
import { SplitBar } from '../../../ui/split-bar'
import { sumShown } from '../../../ui/suppressed-value'
import { answerParts, fullWeeks, suppressibleWeekPoints } from '../engagement-text'
import { weeklyTotalText } from '../weekly-total'
import './awareness-plate.css'

interface AwarenessPlateProps {
  range: Models.AdminRange
}

const AWARENESS_FLAG = 'AWARENESS_ENABLED'
const MEMORY_UNIT = { one: 'memory record', other: 'memory records' }

export const AwarenessPlate = ({ range }: AwarenessPlateProps) => {
  const options = adminQueries.engagement(range)
  const query = useQuery(options)
  const flags = useQuery(adminQueries.flags)
  useReportSync('engagement', options.queryKey, query)
  useReportSync('the flags', adminQueries.flags.queryKey, flags)
  const awarenessOff = isFlagOff(flags.data, AWARENESS_FLAG)

  return (
    <ChartPanel
      title="Awareness Engine"
      subtitle={`In ${rangeText(range)}. Counts only, never what a conclusion said.`}
      query={query}
      kind="lines"
    >
      {(engagement, animate) => {
        const offered = engagement.awareness.hypothesesOffered
        const memoryWeeks = fullWeeks(engagement.memoryRecordsPerWeek)
        const memory = sumShown(memoryWeeks.map((week) => week.value))
        const memoryAllHidden = memoryWeeks.length > 0 && memory.hiddenCount === memoryWeeks.length
        const memoryPoints = suppressibleWeekPoints(engagement.memoryRecordsPerWeek, new Date(engagement.asOf))
        return (
          <div className="awareness-plate">
            <section className="awareness-plate__column" aria-label="Conclusions offered">
              {awarenessOff ? (
                <>
                  <h3 className="t-stat-label">Conclusions offered</h3>
                  <FeatureOffNote flagKey={AWARENESS_FLAG} variant="stat" />
                </>
              ) : (
                <PlateStat
                  label="Conclusions offered"
                  {...(offered.suppressed
                    ? { state: 'hidden' as const }
                    : {
                        value: formatCount(offered.count),
                        muted: offered.count === 0,
                        sub: offered.count === 0 ? `None in ${rangeText(range)}` : 'in total',
                      })}
                />
              )}
            </section>
            <section className="awareness-plate__column" aria-label="How people answered">
              <h3 className="t-stat-label">How people answered</h3>
              {awarenessOff ? (
                <FeatureOffNote flagKey={AWARENESS_FLAG} variant="stat" />
              ) : (
                <>
                  <SplitBar label="How people answered" parts={answerParts(engagement.awareness.claims)} />
                  <p className="t-meta">An undone answer counts as not answered.</p>
                </>
              )}
            </section>
            <section className="awareness-plate__column" aria-label="Memory records">
              <PlateStat
                label="Memory records"
                {...(memoryAllHidden
                  ? { state: 'hidden' as const }
                  : {
                      value: formatCount(memory.total),
                      muted: memory.total === 0,
                      sub: weeklyTotalText(engagement.memoryRecordsPerWeek, MEMORY_UNIT),
                    })}
              />
              {memoryPoints.length > 0 && (
                <BarSeries
                  label="Memory records per full week"
                  points={memoryPoints}
                  tooltip={(point) =>
                    point.hidden
                      ? [`Week of ${point.label}`, 'Hidden, fewer than 5 people']
                      : [`Week of ${point.label}`, countNoun(point.value ?? 0, MEMORY_UNIT.one, MEMORY_UNIT.other)]
                  }
                  animate={animate}
                  height="short"
                  table={{
                    caption: 'Memory records per full week',
                    columns: ['Week of', 'Memory records'],
                    rows: memoryPoints.map((point) => [
                      point.label,
                      point.hidden ? 'Hidden' : formatCount(point.value ?? 0),
                    ]),
                  }}
                />
              )}
            </section>
          </div>
        )
      }}
    </ChartPanel>
  )
}
