import { describe, expect, it } from 'vitest'
import { labelNamesOf, liveLabelRefs } from './_reading-labels'
import type { ReadingLabelRef } from './_reading-passages'

const mention = (
  moodEntryId: string,
  kind: string,
  key: string,
  options: { display?: string | null; mention?: string; span?: string } = {},
) => ({
  moodEntryId,
  mention: options.mention ?? key,
  span: options.span ?? options.mention ?? key,
  label: { id: `id-${key}`, kind, key, display: options.display ?? null },
})

describe('[liveLabelRefs]', () => {
  const entry = { id: 'e1', reflection: 'Hablé con Marta del trabajo.', themes: ['work'] }

  it('Given a person mention and a theme the entry carries, should keep both', () => {
    const refs = liveLabelRefs(entry, [
      mention('e1', 'person', 'marta', { display: 'Marta', mention: 'Marta' }),
      mention('e1', 'theme', 'work', { mention: 'trabajo' }),
    ])
    expect(refs.map((ref) => ref.id)).toEqual(['id-marta', 'id-work'])
  })

  it('Given a theme the memory fact no longer carries, should drop it', () => {
    expect(liveLabelRefs({ ...entry, themes: [] }, [mention('e1', 'theme', 'work', { mention: 'trabajo' })])).toEqual([])
  })

  it('Given a mention whose words are no longer in the text, should drop it', () => {
    expect(liveLabelRefs(entry, [mention('e1', 'person', 'luis', { display: 'Luis', mention: 'Luis' })])).toEqual([])
  })

  it('Given mentions of another entry, should ignore them', () => {
    expect(liveLabelRefs(entry, [mention('e2', 'person', 'marta', { display: 'Marta', mention: 'Marta' })])).toEqual([])
  })
})

describe('[labelNamesOf]', () => {
  const ref = (kind: string, key: string, display: string | null): ReadingLabelRef => ({
    id: key,
    kind,
    key,
    display,
    phrases: [],
  })

  it('Given a theme, a person and an unknown theme, should name them in the locale and skip what has no word', () => {
    expect(labelNamesOf([ref('theme', 'conflict', null), ref('person', 'marta', 'Marta'), ref('theme', 'nonsense', null)], 'es')).toEqual([
      'los conflictos',
      'Marta',
    ])
  })

  it('Given more than six labels, should keep six', () => {
    const many = Array.from({ length: 9 }, (_, index) => ref('person', `p${index}`, `Persona${index}`))
    expect(labelNamesOf(many, 'en')).toHaveLength(6)
  })
})
