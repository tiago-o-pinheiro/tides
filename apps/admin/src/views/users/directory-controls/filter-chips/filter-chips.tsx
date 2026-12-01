import { FILTER_OPTIONS, type UserFilter } from '../../directory'
import './filter-chips.css'

interface FilterChipsProps {
  value: UserFilter
  onChange: (filter: UserFilter) => void
}

export const FilterChips = ({ value, onChange }: FilterChipsProps) => (
  <div role="group" aria-label="Show accounts" className="filter-chips">
    {FILTER_OPTIONS.map((option) => (
      <button
        key={option.value}
        type="button"
        className="filter-chips__chip"
        aria-pressed={option.value === value}
        onClick={() => onChange(option.value)}
      >
        {option.label}
      </button>
    ))}
  </div>
)
