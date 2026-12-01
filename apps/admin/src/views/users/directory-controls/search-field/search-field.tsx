import { useId } from 'react'
import { Icon } from '../../../../ui/icon'
import { useDebouncedSearch } from './hooks/use-debounced-search'
import './search-field.css'

interface SearchFieldProps {
  onSearch: (search: string) => void
}

export const SearchField = ({ onSearch }: SearchFieldProps) => {
  const inputId = useId()
  const [text, setText] = useDebouncedSearch(onSearch)

  return (
    <div className="search-field">
      <label htmlFor={inputId} className="visually-hidden">
        Search accounts by email
      </label>
      <Icon name="search" />
      <input
        id={inputId}
        type="search"
        className="search-field__input"
        placeholder="Search by email"
        autoComplete="off"
        spellCheck={false}
        maxLength={200}
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
    </div>
  )
}
