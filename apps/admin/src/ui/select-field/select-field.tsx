import { useId } from 'react'
import { Icon } from '../icon'
import './select-field.css'

export interface SelectOption<T extends string> {
  value: T
  label: string
}

interface SelectFieldProps<T extends string> {
  label: string
  hideLabel?: boolean
  options: ReadonlyArray<SelectOption<T>>
  value: T
  onChange: (value: T) => void
}

export const SelectField = <T extends string>({
  label,
  hideLabel = false,
  options,
  value,
  onChange,
}: SelectFieldProps<T>) => {
  const selectId = useId()

  const handleChange = (next: string) => {
    const chosen = options.find((option) => option.value === next)
    if (chosen) onChange(chosen.value)
  }

  return (
    <div className="select-field">
      <label htmlFor={selectId} className={hideLabel ? 'visually-hidden' : 'select-field__label'}>
        {label}
      </label>
      <div className="select-field__box">
        <select
          id={selectId}
          className="select-field__control"
          value={value}
          onChange={(event) => handleChange(event.target.value)}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <Icon name="chevron-down" size="small" />
      </div>
    </div>
  )
}
