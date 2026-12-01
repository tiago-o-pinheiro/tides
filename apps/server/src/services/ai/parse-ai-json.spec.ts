import { describe, expect, it } from 'vitest'
import { parseAiJsonBody, parseMemoryBlock, parseMemoryOnlyBody } from './parse-ai-json'

const body = (overrides: Record<string, unknown> = {}): string =>
  JSON.stringify({ title: 'A quiet title', body: 'A settled body of reflection.', ...overrides })

const memoryText = (memory: Record<string, unknown>): string => JSON.stringify({ memory })

describe('[parseAiJsonBody]', () => {
  it('Given a title and a body, should return exactly those two, trimmed', () => {
    expect(parseAiJsonBody(JSON.stringify({ title: '  A title ', body: ' A body. ' }))).toEqual({
      title: 'A title',
      body: 'A body.',
    })
  })

  it('Given a stray memory key from the model, should return the insight and nothing else', () => {
    const result = parseAiJsonBody(
      body({ memory: { keywords: ['sleep'], moodSignal: 'steady-and-quiet', themes: ['sleep'], openThread: null } }),
    )

    expect(result).toEqual({ title: 'A quiet title', body: 'A settled body of reflection.' })
  })

  it('Given malformed JSON, should return null', () => {
    expect(parseAiJsonBody('{not json')).toBeNull()
  })

  it('Given an empty body, should return null', () => {
    expect(parseAiJsonBody(JSON.stringify({ title: 'A title', body: '' }))).toBeNull()
  })

  it('Given no title, should return null', () => {
    expect(parseAiJsonBody(JSON.stringify({ body: 'A body.' }))).toBeNull()
  })
})

describe('[parseMemoryOnlyBody] normalization', () => {
  it.each(['a string', { not: 'an array' }, 42])(
    'Given keywords as %j, should return keywords: [] and keep the rest of the block',
    (keywords) => {
      const result = parseMemoryOnlyBody(memoryText({ keywords, moodSignal: 'steady-and-quiet', themes: [], openThread: null }))

      expect(result?.keywords).toEqual([])
      expect(result?.moodSignal).toBe('steady-and-quiet')
    },
  )

  it('Given 9 keywords, should keep the first 5', () => {
    const result = parseMemoryOnlyBody(memoryText({ keywords: ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i'] }))

    expect(result?.keywords).toEqual(['a', 'b', 'c', 'd', 'e'])
  })

  it('Given duplicates differing only in case/whitespace, should dedupe', () => {
    const result = parseMemoryOnlyBody(memoryText({ keywords: ['Job Loss', '  job loss  ', 'JOB LOSS'] }))

    expect(result?.keywords).toEqual(['job loss'])
  })

  it('Given a keyword longer than 40 chars, should drop that keyword and keep the others', () => {
    const result = parseMemoryOnlyBody(memoryText({ keywords: ['sleep', 'x'.repeat(41), 'work'] }))

    expect(result?.keywords).toEqual(['sleep', 'work'])
  })

  it.each([42, 'x'.repeat(41)])(
    'Given moodSignal as %j (non-string or over-long), should return moodSignal: null without failing the block',
    (moodSignal) => {
      const result = parseMemoryOnlyBody(memoryText({ keywords: ['sleep'], moodSignal, themes: [], openThread: null }))

      expect(result?.moodSignal).toBeNull()
      expect(result?.keywords).toEqual(['sleep'])
    },
  )

  it('Given a non-empty MEMORY_THEMES vocabulary, should drop out-of-vocabulary themes', () => {
    const result = parseMemoryOnlyBody(memoryText({ themes: ['work', 'not-a-real-theme', 'sleep'] }))

    expect(result?.themes).toEqual(['work', 'sleep'])
  })

  it.each([
    { label: 'a place', feeling: undefined },
    { label: 42, feeling: 'sad' },
    { label: '   ', feeling: 'sad' },
    { label: 'x'.repeat(121), feeling: 'sad' },
  ])('Given a malformed openThread %j, should return openThread: null', (openThread) => {
    const result = parseMemoryOnlyBody(memoryText({ keywords: ['sleep'], openThread }))

    expect(result?.openThread).toBeNull()
  })

  it('Given an openThread in Spanish with accents and capitals, should store label and feeling byte-for-byte after trimming only', () => {
    const result = parseMemoryOnlyBody(
      memoryText({ openThread: { label: '  que me han echado del trabajo  ', feeling: '  Tristeza  ' } }),
    )

    expect(result?.openThread).toEqual({ label: 'que me han echado del trabajo', feeling: 'Tristeza' })
  })

  it('Given a block whose every field normalizes away, should return null', () => {
    const result = parseMemoryOnlyBody(
      memoryText({
        keywords: ['x'.repeat(41)],
        moodSignal: 'not-a-real-signal',
        themes: ['not-a-real-theme'],
        openThread: null,
      }),
    )

    expect(result).toBeNull()
  })

  it('Given a valid block, should return it normalized', () => {
    const result = parseMemoryOnlyBody(
      memoryText({
        keywords: ['Sleep', 'Work Deadline'],
        moodSignal: 'HEAVY-AND-HOLDING',
        themes: ['sleep', 'work'],
        openThread: { label: 'the deadline at work', feeling: 'dread' },
      }),
    )

    expect(result).toEqual({
      keywords: ['sleep', 'work deadline'],
      moodSignal: 'heavy-and-holding',
      themes: ['sleep', 'work'],
      openThread: { label: 'the deadline at work', feeling: 'dread' },
    })
  })
})

describe('[parseMemoryBlock]', () => {
  it('Given a non-object value, should return null', () => {
    expect(parseMemoryBlock(null)).toBeNull()
    expect(parseMemoryBlock('nope')).toBeNull()
    expect(parseMemoryBlock(42)).toBeNull()
    expect(parseMemoryBlock([])).toBeNull()
  })

  it('Given extra unknown properties, should ignore them silently', () => {
    const result = parseMemoryBlock({
      keywords: ['sleep'],
      somethingUnexpected: 'ignore me',
      openThread: { label: 'a thing', feeling: 'worry', extra: 'nope' },
    })

    expect(result).toEqual({
      keywords: ['sleep'],
      moodSignal: null,
      themes: [],
      openThread: { label: 'a thing', feeling: 'worry' },
    })
  })
})

describe('[parseMemoryOnlyBody]', () => {
  it('Given a {"memory": {...}} wrapper, should parse the inner block', () => {
    const text = JSON.stringify({
      memory: { keywords: ['sleep'], moodSignal: null, themes: [], openThread: null },
    })

    expect(parseMemoryOnlyBody(text)).toEqual({
      keywords: ['sleep'],
      moodSignal: null,
      themes: [],
      openThread: null,
    })
  })

  it('Given a bare memory-shaped object with no wrapper, should still parse it', () => {
    const text = JSON.stringify({ keywords: ['work'], moodSignal: null, themes: [], openThread: null })

    expect(parseMemoryOnlyBody(text)).toEqual({
      keywords: ['work'],
      moodSignal: null,
      themes: [],
      openThread: null,
    })
  })

  it('Given a title/body response with no memory anywhere, should return null', () => {
    const text = JSON.stringify({ title: 'A title', body: 'A body.' })

    expect(parseMemoryOnlyBody(text)).toBeNull()
  })

  it('Given invalid JSON, should return null without throwing', () => {
    expect(parseMemoryOnlyBody('not json')).toBeNull()
  })

  it('Given a JSON array at the top level, should return null', () => {
    expect(parseMemoryOnlyBody('[]')).toBeNull()
  })

  it('Given an entirely empty memory block, should return null', () => {
    const text = JSON.stringify({ memory: { keywords: [], moodSignal: null, themes: [], openThread: null } })

    expect(parseMemoryOnlyBody(text)).toBeNull()
  })
})

describe('[parseMemoryOnlyBody] entry labels (v2)', () => {
  const v2 = (extra: Record<string, unknown>): string =>
    memoryText({ moodSignal: null, themes: ['work', 'closeness'], keywords: [], openThread: null, ...extra })

  it('Given the v1 shape, should parse and carry no label keys', () => {
    const block = parseMemoryOnlyBody(
      memoryText({ moodSignal: 'steady-and-quiet', themes: ['work'], keywords: ['sleep'], openThread: null }),
    )

    expect(block).toEqual({ moodSignal: 'steady-and-quiet', themes: ['work'], keywords: ['sleep'], openThread: null })
  })

  it('Given all three v2 keys, should return them trimmed', () => {
    const block = parseMemoryOnlyBody(
      v2({
        themeWords: { work: ' mucho trabajo ' },
        people: [{ name: 'mi hermana', mention: 'a mi hermana' }],
        places: [{ name: 'la oficina', mention: 'en la oficina' }],
      }),
    )

    expect(block?.themeWords).toEqual({ work: 'mucho trabajo' })
    expect(block?.people).toEqual([{ name: 'mi hermana', mention: 'a mi hermana' }])
    expect(block?.places).toEqual([{ name: 'la oficina', mention: 'en la oficina' }])
  })

  it('Given a missing label key, should omit it and keep the others', () => {
    const block = parseMemoryOnlyBody(v2({ people: [{ name: 'Marta', mention: 'Marta' }] }))

    expect(block?.people).toEqual([{ name: 'Marta', mention: 'Marta' }])
    expect(block).not.toHaveProperty('themeWords')
    expect(block).not.toHaveProperty('places')
  })

  it('Given a themeWords key outside that entry\'s themes, should drop that key only', () => {
    const block = parseMemoryOnlyBody(v2({ themeWords: { work: 'la oficina', sleep: 'dormí mal' } }))

    expect(block?.themeWords).toEqual({ work: 'la oficina' })
  })

  it('Given more people and places than the caps, should keep the first 4 and 3', () => {
    const item = (n: number) => ({ name: `n${n}`, mention: `m${n}` })
    const block = parseMemoryOnlyBody(v2({ people: [1, 2, 3, 4, 5].map(item), places: [1, 2, 3, 4].map(item) }))

    expect(block?.people).toHaveLength(4)
    expect(block?.places).toHaveLength(3)
  })

  it('Given a name over 40, should drop that item alone', () => {
    const block = parseMemoryOnlyBody(
      v2({
        people: [
          { name: 'n'.repeat(41), mention: 'ok' },
          { name: 'n'.repeat(40), mention: 'm'.repeat(60) },
        ],
      }),
    )

    expect(block?.people).toEqual([{ name: 'n'.repeat(40), mention: 'm'.repeat(60) }])
  })

  it('Given a mention over 60 and a name within the cap, should keep the item with the name as mention', () => {
    const block = parseMemoryOnlyBody(
      v2({
        people: [{ name: 'Bia', mention: 'm'.repeat(61) }],
        places: [{ name: 'Girona', mention: 'm'.repeat(94) }],
      }),
    )

    expect(block?.people).toEqual([{ name: 'Bia', mention: 'Bia' }])
    expect(block?.places).toEqual([{ name: 'Girona', mention: 'Girona' }])
  })

  it('Given a mention over 60 and an empty or over-long name, should drop that item', () => {
    const block = parseMemoryOnlyBody(
      v2({
        people: [
          { name: '', mention: 'm'.repeat(61) },
          { name: 'n'.repeat(41), mention: 'm'.repeat(61) },
        ],
      }),
    )

    expect(block).not.toHaveProperty('people')
  })

  it('Given malformed items, should drop each alone and keep the fact', () => {
    const block = parseMemoryOnlyBody(
      v2({
        people: [null, 'Marta', { name: 'Marta' }, { name: '', mention: 'x' }, { name: 3, mention: 'x' }, { name: 'Ana', mention: 'Ana' }],
        places: 'Girona',
        themeWords: { work: '', closeness: 4 },
      }),
    )

    expect(block?.people).toEqual([{ name: 'Ana', mention: 'Ana' }])
    expect(block).not.toHaveProperty('places')
    expect(block).not.toHaveProperty('themeWords')
    expect(block?.themes).toEqual(['work', 'closeness'])
  })
})
