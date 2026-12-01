import { describe, expect, it } from 'vitest'
import { INITIAL_DIRECTORY } from '../directory'
import { userListKey } from './user-list-key'

describe('[userListKey]', () => {
  it('Given only the desktop page changes, should keep the phone list as it is', () => {
    expect(userListKey({ ...INITIAL_DIRECTORY, page: 3 })).toBe(userListKey(INITIAL_DIRECTORY))
  })

  it('Given a new search, filter or sort, should start the phone list again from the top', () => {
    const initial = userListKey(INITIAL_DIRECTORY)
    expect(userListKey({ ...INITIAL_DIRECTORY, search: 'ana' })).not.toBe(initial)
    expect(userListKey({ ...INITIAL_DIRECTORY, filter: 'quiet' })).not.toBe(initial)
    expect(userListKey({ ...INITIAL_DIRECTORY, direction: 'asc' })).not.toBe(initial)
  })
})
