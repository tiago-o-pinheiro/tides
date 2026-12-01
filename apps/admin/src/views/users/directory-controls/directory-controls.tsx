import type { Dispatch } from 'react'
import type { DirectoryAction, DirectoryState } from '../directory'
import { FilterChips } from './filter-chips'
import { SearchField } from './search-field'
import { SortSelect } from './sort-select'
import './directory-controls.css'

interface DirectoryControlsProps {
  directory: DirectoryState
  dispatch: Dispatch<DirectoryAction>
  isDesktop: boolean
}

export const DirectoryControls = ({ directory, dispatch, isDesktop }: DirectoryControlsProps) => (
  <div className="directory-controls">
    <SearchField onSearch={(search) => dispatch({ type: 'searched', search })} />
    <FilterChips
      value={directory.filter}
      onChange={(filter) => dispatch({ type: 'filtered', filter })}
    />
    {!isDesktop && (
      <SortSelect
        sort={directory.sort}
        direction={directory.direction}
        onChoose={(sort, direction) => dispatch({ type: 'sort-chosen', sort, direction })}
      />
    )}
  </div>
)
