import type { CSSProperties } from 'react'
import type { Models } from '@tides/models'
import { formatCount, formatPct } from '../../../../core/format'
import { toneClass } from '../../../../tones'
import { MOODS, cellAlpha } from '../../mood-sky-text'

interface SignRowProps {
  label: string
  row: Models.AdminExplorationSignMoodRow | undefined
  columnMax: Readonly<Record<string, number>>
  minimumPeople: number
}

export const SignRow = ({ label, row, columnMax, minimumPeople }: SignRowProps) => {
  const people = row?.distinctUsers ?? 0

  const cells = (() => {
    if (people === 0) {
      return (
        <td colSpan={MOODS.length} className="mood-sign__note">
          No one with this sign
        </td>
      )
    }
    if (row === undefined || row.suppressed || row.cells === null) {
      return (
        <td colSpan={MOODS.length} className="mood-sign__note mood-sign__note--hidden">
          Hidden, fewer than {formatCount(minimumPeople)} people
        </td>
      )
    }
    const shown = row.cells
    return MOODS.map((mood) => {
      const pct = shown.find((cell) => cell.mood === mood.key)?.pct ?? 0
      return (
        <td
          key={mood.key}
          className={`mood-sign__cell ${toneClass(mood.tone)}`}
          style={{ '--alpha': cellAlpha(pct, columnMax[mood.key] ?? 0) } as CSSProperties}
        >
          {formatPct(pct)}
        </td>
      )
    })
  })()

  return (
    <tr>
      <th scope="row" className="mood-sign__label">
        {label}
      </th>
      <td className="mood-sign__people">{formatCount(people)}</td>
      {cells}
    </tr>
  )
}
