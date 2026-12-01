import { beforeEach, describe, expect, it, vi } from 'vitest'

const knownNamesMock = vi.fn()

vi.mock('../repositories/user-label.repository', () => ({
  UserLabelRepository: class {
    knownNames = knownNamesMock
  },
}))

const { labelledFactOf, loadKnownNames } = await import('./label-aware-fact')

beforeEach(() => {
  knownNamesMock.mockReset().mockResolvedValue([])
})

describe('[labelledFactOf]', () => {
  it('Given a fact, should mark it v2 and leave its themes untouched', () => {
    const fact = labelledFactOf({
      userId: 'u',
      moodEntryId: 'e1',
      keywords: [],
      moodSignal: null,
      themes: ['work', 'rest'],
      openThread: null,
      lens: 'gestalt',
    })
    expect(fact).toMatchObject({ themes: ['work', 'rest'], extractionVersion: 'v2' })
  })
})

describe('[loadKnownNames]', () => {
  it('Given the query fails, should return no names', async () => {
    knownNamesMock.mockRejectedValue(new Error('db'))
    expect(await loadKnownNames('u')).toEqual([])
  })
})
