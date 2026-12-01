import type { Models } from '@tides/models'

export type UserSort = NonNullable<Models.AdminUsersQuery['sort']>
export type UserFilter = NonNullable<Models.AdminUsersQuery['filter']>
export type UserSortDirection = NonNullable<Models.AdminUsersQuery['direction']>

export type DirectoryRow = Models.AdminUserRow

export const PAGE_SIZE = 50
export const SKELETON_ROWS = 8

export interface DirectoryState {
  search: string
  filter: UserFilter
  sort: UserSort
  direction: UserSortDirection
  page: number
}

export const INITIAL_DIRECTORY: DirectoryState = {
  search: '',
  filter: 'all',
  sort: 'lastActive',
  direction: 'desc',
  page: 0,
}

export type DirectoryAction =
  | { type: 'searched'; search: string }
  | { type: 'filtered'; filter: UserFilter }
  | { type: 'sort-toggled'; sort: UserSort }
  | { type: 'sort-chosen'; sort: UserSort; direction: UserSortDirection }
  | { type: 'paged'; page: number }

const FIRST_DIRECTION: Record<UserSort, UserSortDirection> = {
  email: 'asc',
  createdAt: 'desc',
  lastActive: 'desc',
  lastCheckIn: 'desc',
  lastSignedIn: 'desc',
  entries: 'desc',
  entriesLast30d: 'desc',
  language: 'asc',
  build: 'desc',
}

export const directoryReducer = (
  state: DirectoryState,
  action: DirectoryAction,
): DirectoryState => {
  switch (action.type) {
    case 'searched':
      return action.search === state.search ? state : { ...state, search: action.search, page: 0 }
    case 'filtered':
      return { ...state, filter: action.filter, page: 0 }
    case 'sort-toggled':
      if (action.sort === state.sort) {
        return { ...state, direction: state.direction === 'asc' ? 'desc' : 'asc', page: 0 }
      }
      return { ...state, sort: action.sort, direction: FIRST_DIRECTION[action.sort], page: 0 }
    case 'sort-chosen':
      return { ...state, sort: action.sort, direction: action.direction, page: 0 }
    case 'paged':
      return { ...state, page: Math.max(0, action.page) }
  }
}

export const directoryQuery = (state: DirectoryState, page: number): Models.AdminUsersQuery => ({
  limit: PAGE_SIZE,
  offset: page * PAGE_SIZE,
  filter: state.filter,
  sort: state.sort,
  direction: state.direction,
  ...(state.search.length > 0 ? { search: state.search } : {}),
})

export const FILTER_OPTIONS: ReadonlyArray<{ value: UserFilter; label: string }> = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active past 7 days' },
  { value: 'no-check-in', label: 'No check-in' },
  { value: 'never', label: 'Onboarding incomplete' },
  { value: 'quiet', label: 'No activity 30 days' },
  { value: 'onboarded', label: 'Onboarded' },
]

const SORT_NAMES: Record<UserSort, string> = {
  lastActive: 'Last seen',
  lastCheckIn: 'Last check-in',
  createdAt: 'Joined',
  entries: 'Check-ins',
  email: 'Email',
  lastSignedIn: 'Last signed in',
  entriesLast30d: 'Check-ins in 30 days',
  language: 'Language',
  build: 'Build',
}

export const sortLabel = (sort: UserSort, direction: UserSortDirection): string => {
  if (sort === 'email') return direction === 'asc' ? 'Email, A to Z' : 'Email, Z to A'
  if (sort === 'entries') return direction === 'desc' ? 'Most check-ins, all time' : 'Fewest check-ins, all time'
  if (sort === 'entriesLast30d') {
    return direction === 'desc' ? 'Most check-ins, 30 days' : 'Fewest check-ins, 30 days'
  }
  if (sort === 'language') return direction === 'asc' ? 'By language' : 'By language, reversed'
  if (sort === 'build') return direction === 'desc' ? 'Newest build first' : 'Oldest build first'
  return `${SORT_NAMES[sort]}, ${direction === 'desc' ? 'newest first' : 'oldest first'}`
}

const SORT_CHOICES: ReadonlyArray<{ sort: UserSort; direction: UserSortDirection }> = [
  { sort: 'lastActive', direction: 'desc' },
  { sort: 'lastCheckIn', direction: 'desc' },
  { sort: 'createdAt', direction: 'desc' },
  { sort: 'createdAt', direction: 'asc' },
  { sort: 'entriesLast30d', direction: 'desc' },
  { sort: 'entries', direction: 'desc' },
  { sort: 'email', direction: 'asc' },
  { sort: 'language', direction: 'asc' },
  { sort: 'build', direction: 'asc' },
  { sort: 'lastSignedIn', direction: 'desc' },
]

export const sortChoiceValue = (sort: UserSort, direction: UserSortDirection): string =>
  `${sort}:${direction}`

export const sortChoicesFor = (state: Pick<DirectoryState, 'sort' | 'direction'>) => {
  const offered = SORT_CHOICES.some(
    (choice) => choice.sort === state.sort && choice.direction === state.direction,
  )
  const choices = offered ? SORT_CHOICES : [...SORT_CHOICES, { sort: state.sort, direction: state.direction }]
  return choices.map((choice) => ({
    ...choice,
    value: sortChoiceValue(choice.sort, choice.direction),
    label: sortLabel(choice.sort, choice.direction),
  }))
}

export const emptyDirectoryText = (state: Pick<DirectoryState, 'search' | 'filter'>): string => {
  if (state.search.length > 0) return 'No accounts match this search.'
  if (state.filter !== 'all') return 'No accounts match this filter.'
  return 'No accounts yet.'
}
