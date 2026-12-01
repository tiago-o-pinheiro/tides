import { describe, expect, it } from 'vitest'
import {
  INITIAL_DIRECTORY,
  directoryQuery,
  directoryReducer,
  emptyDirectoryText,
  sortChoicesFor,
  sortLabel,
} from './directory'

describe('[users directory]', () => {
  it('Given the first visit, should sort by last seen, newest first, on page one of everyone', () => {
    expect(INITIAL_DIRECTORY).toEqual({
      search: '',
      filter: 'all',
      sort: 'lastActive',
      direction: 'desc',
      page: 0,
    })
  })

  it('Given a search, filter or sort change, should return to the first page', () => {
    const onPageThree = { ...INITIAL_DIRECTORY, page: 2 }
    expect(directoryReducer(onPageThree, { type: 'searched', search: 'ana' }).page).toBe(0)
    expect(directoryReducer(onPageThree, { type: 'filtered', filter: 'quiet' }).page).toBe(0)
    expect(directoryReducer(onPageThree, { type: 'sort-toggled', sort: 'email' }).page).toBe(0)
  })

  it('Given the same search again, should keep the same state so nothing refetches', () => {
    expect(directoryReducer(INITIAL_DIRECTORY, { type: 'searched', search: '' })).toBe(
      INITIAL_DIRECTORY,
    )
  })

  it('Given the sorted header is pressed again, should flip its direction', () => {
    const flipped = directoryReducer(INITIAL_DIRECTORY, { type: 'sort-toggled', sort: 'lastActive' })
    expect(flipped).toMatchObject({ sort: 'lastActive', direction: 'asc' })
  })

  it('Given a new header, should start from its natural direction', () => {
    expect(directoryReducer(INITIAL_DIRECTORY, { type: 'sort-toggled', sort: 'email' })).toMatchObject({
      sort: 'email',
      direction: 'asc',
    })
    expect(
      directoryReducer(
        { ...INITIAL_DIRECTORY, sort: 'email', direction: 'asc' },
        { type: 'sort-toggled', sort: 'entries' },
      ),
    ).toMatchObject({ sort: 'entries', direction: 'desc' })
  })

  it('Given a page, should ask the server for that window of fifty and leave an empty search out', () => {
    expect(directoryQuery({ ...INITIAL_DIRECTORY, page: 2 }, 2)).toEqual({
      limit: 50,
      offset: 100,
      filter: 'all',
      sort: 'lastActive',
      direction: 'desc',
    })
    expect(directoryQuery({ ...INITIAL_DIRECTORY, search: 'ana' }, 0).search).toBe('ana')
  })

  it('Given a negative page, should stay on the first page', () => {
    expect(directoryReducer(INITIAL_DIRECTORY, { type: 'paged', page: -1 }).page).toBe(0)
  })

  it('Given a sort the phone list does not offer, should still show it as the current choice', () => {
    const choices = sortChoicesFor({ sort: 'lastActive', direction: 'asc' })
    expect(choices.at(-1)).toMatchObject({ value: 'lastActive:asc', label: 'Last seen, oldest first' })
    expect(sortChoicesFor(INITIAL_DIRECTORY).some((choice) => choice.sort === 'lastSignedIn')).toBe(
      true,
    )
  })

  it('Given each sort, should read as plain words', () => {
    expect(sortLabel('email', 'asc')).toBe('Email, A to Z')
    expect(sortLabel('entries', 'desc')).toBe('Most check-ins, all time')
    expect(sortLabel('createdAt', 'asc')).toBe('Joined, oldest first')
    expect(sortLabel('entriesLast30d', 'desc')).toBe('Most check-ins, 30 days')
    expect(sortLabel('language', 'asc')).toBe('By language')
    expect(sortLabel('build', 'asc')).toBe('Oldest build first')
  })

  it('Given the 30-day count, language or build is chosen, should start from its natural direction', () => {
    const toggled = (sort: 'entriesLast30d' | 'language' | 'build') =>
      directoryReducer(INITIAL_DIRECTORY, { type: 'sort-toggled', sort }).direction
    expect(toggled('entriesLast30d')).toBe('desc')
    expect(toggled('language')).toBe('asc')
    expect(toggled('build')).toBe('desc')
  })

  it('Given an empty result, should say why it is empty', () => {
    expect(emptyDirectoryText({ search: 'zz', filter: 'all' })).toBe('No accounts match this search.')
    expect(emptyDirectoryText({ search: '', filter: 'quiet' })).toBe('No accounts match this filter.')
    expect(emptyDirectoryText({ search: '', filter: 'all' })).toBe('No accounts yet.')
  })
})
