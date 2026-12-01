import './period-control.css'

export interface PeriodOption<T extends string | number> {
  value: T
  label: string
}

interface PeriodControlProps<T extends string | number> {
  label: string
  options: ReadonlyArray<PeriodOption<T>>
  value: T
  onChange: (value: T) => void
}

export const PeriodControl = <T extends string | number>({
  label,
  options,
  value,
  onChange,
}: PeriodControlProps<T>) => (
  <div role="group" aria-label={label} className="period-control">
    {options.map((option) => (
      <button
        key={option.value}
        type="button"
        className="period-control__option"
        aria-pressed={option.value === value}
        onClick={() => onChange(option.value)}
      >
        {option.label}
      </button>
    ))}
  </div>
)
