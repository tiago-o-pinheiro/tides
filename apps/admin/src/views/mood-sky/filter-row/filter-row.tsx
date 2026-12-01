import { useQuery } from '@tides/react-kit'
import { adminQueries } from '../../../core/queries'
import { PeriodControl } from '../../../ui/period-control'
import { SelectField } from '../../../ui/select-field'
import {
  BASIS_OPTIONS,
  LANGUAGE_OPTIONS,
  type ExplorationBasis,
  type ExplorationChoice,
  type ExplorationLanguage,
} from '../mood-sky-choices'
import { windowText } from '../mood-sky-text'
import './filter-row.css'

interface FilterRowProps {
  choice: ExplorationChoice
  onLanguage: (language: ExplorationLanguage) => void
  onBasis: (basis: ExplorationBasis) => void
}

export const FilterRow = ({ choice, onLanguage, onBasis }: FilterRowProps) => {
  const { data } = useQuery(adminQueries.exploration(choice))

  return (
    <div className="filter-row">
      <SelectField label="Language" options={LANGUAGE_OPTIONS} value={choice.language} onChange={onLanguage} />
      <div className="filter-row__basis">
        <span className="filter-row__label">Count by</span>
        <PeriodControl label="Count by" options={BASIS_OPTIONS} value={choice.basis} onChange={onBasis} />
      </div>
      {data && <p className="t-meta filter-row__window">{windowText(data.window, new Date(data.asOf))}</p>}
    </div>
  )
}
