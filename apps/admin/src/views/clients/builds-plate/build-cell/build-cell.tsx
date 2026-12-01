import { platformName, type OldBuild } from '../../../../core/attention/attention-rules'
import { AttentionMark } from '../../../../ui/attention-mark'
import { Swatch } from '../../../../ui/swatch'
import { behindText, type BuildRow } from '../../build-rows'
import './build-cell.css'

interface BuildCellProps {
  row: BuildRow
  oldBuilds: readonly OldBuild[]
}

const NOT_REPORTED_NOTE = 'Phones on a build from before version reporting began. Each one reports once it updates.'

export const BuildCell = ({ row, oldBuilds }: BuildCellProps) => {
  const flagged = oldBuilds.filter((build) => build.appVersion === row.version)
  const note = (() => {
    if (row.version === null) return NOT_REPORTED_NOTE
    if (row.behind === null || row.behind === 0) return null
    return behindText(row.behind)
  })()

  return (
    <span className="build-cell">
      <span className="build-cell__name">
        <Swatch tone={row.tone} />
        <span>{row.version ?? 'Build not reported'}</span>
        {row.behind === 0 && <span className="build-cell__newest">Newest</span>}
      </span>
      {flagged.length > 0 ? (
        <span className="build-cell__note build-cell__note--attention">
          <AttentionMark />
          {note} on {flagged.map((build) => platformName(build.platform)).join(' and ')}.
        </span>
      ) : (
        note && <span className="build-cell__note">{row.version === null ? note : `${note}.`}</span>
      )}
    </span>
  )
}
