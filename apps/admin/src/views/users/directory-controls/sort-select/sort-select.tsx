import { SelectField } from '../../../../ui/select-field'
import {
  sortChoiceValue,
  sortChoicesFor,
  type UserSort,
  type UserSortDirection,
} from '../../directory'

interface SortSelectProps {
  sort: UserSort
  direction: UserSortDirection
  onChoose: (sort: UserSort, direction: UserSortDirection) => void
}

export const SortSelect = ({ sort, direction, onChoose }: SortSelectProps) => {
  const choices = sortChoicesFor({ sort, direction })

  const handleChange = (value: string) => {
    const chosen = choices.find((choice) => choice.value === value)
    if (chosen) onChoose(chosen.sort, chosen.direction)
  }

  return (
    <SelectField
      label="Sort accounts"
      hideLabel
      options={choices}
      value={sortChoiceValue(sort, direction)}
      onChange={handleChange}
    />
  )
}
