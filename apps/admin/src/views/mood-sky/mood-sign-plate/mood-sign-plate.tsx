import type { CSSProperties } from 'react'
import { useQuery } from '@tides/react-kit'
import { formatCount } from '../../../core/format'
import { adminQueries } from '../../../core/queries'
import { useReportSync } from '../../../core/sync/use-report-sync'
import { ChartPanel } from '../../../ui/chart-panel'
import type { ExplorationChoice } from '../mood-sky-choices'
import { MOODS, ZODIAC, columnMaxima } from '../mood-sky-text'
import { SignRow } from './sign-row'
import './mood-sign-plate.css'

interface MoodSignPlateProps {
  choice: ExplorationChoice
}

export const MoodSignPlate = ({ choice }: MoodSignPlateProps) => {
  const options = adminQueries.exploration(choice)
  const query = useQuery(options)
  useReportSync('mood and sky', options.queryKey, query)
  const minimum = query.data?.minimumSegmentUsers ?? 0
  const unit = choice.basis === 'people' ? 'people' : 'check-ins'

  return (
    <ChartPanel
      othersStillUpdate={false}
      span="wide"
      title="Mood by sun sign"
      subtitle={`Each row is one sign's ${unit}, split by mood. Each mood column is tinted up to its own largest share.`}
      query={query}
      kind="lines"
      isEmpty={(exploration) => exploration.current.signEligibleUsers === 0}
      emptyText="No one in this period has an eligible chart."
      footer={
        <p className="t-meta">
          Signs with fewer than {formatCount(minimum)} people are hidden, so no one can be picked out.
        </p>
      }
    >
      {(exploration) => {
        const rows = exploration.current.moodBySign
        const columnMax = columnMaxima(rows.filter((row) => !row.suppressed))
        return (
          <div className="mood-sign" role="region" aria-label="Mood by sun sign" tabIndex={0}>
            <table className="mood-sign__table" style={{ '--moods': MOODS.length } as CSSProperties}>
              <caption className="visually-hidden">Share of each mood, by sun sign</caption>
              <thead>
                <tr>
                  <th scope="col" className="mood-sign__header mood-sign__label">
                    Sign
                  </th>
                  <th scope="col" className="mood-sign__header mood-sign__people">
                    People
                  </th>
                  {MOODS.map((mood) => (
                    <th key={mood.key} scope="col" className="mood-sign__header">
                      {mood.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {ZODIAC.map((sign) => (
                  <SignRow
                    key={sign.key}
                    label={sign.label}
                    row={rows.find((row) => row.sign === sign.key)}
                    columnMax={columnMax}
                    minimumPeople={exploration.minimumSegmentUsers}
                  />
                ))}
              </tbody>
            </table>
          </div>
        )
      }}
    </ChartPanel>
  )
}
