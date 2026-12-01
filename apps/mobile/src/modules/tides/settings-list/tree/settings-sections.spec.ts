import { describe, expect, it } from 'vitest'
import { Models } from '@tides/models'
import { REFLECTION_LENS_OPTION_LABEL_KEY } from '../lib'
import { SETTINGS_SECTIONS } from './settings-sections'

describe('[SETTINGS_SECTIONS] Tides+ entry', () => {
  it('Given the tree, should place tides-plus first, with no header and a single plus row', () => {
    const section = SETTINGS_SECTIONS[0]
    expect(section?.id).toBe('tides-plus')
    expect(section?.headerKey).toBeUndefined()
    expect(section?.rows).toHaveLength(1)
    expect(section?.rows[0]?.kind).toBe('plus')
  })
})

describe('[SETTINGS_SECTIONS] reflection entry', () => {
  it('Given the tree, should place reflection at index 3, after appearance and before notifications', () => {
    expect(SETTINGS_SECTIONS[2]?.id).toBe('appearance')
    expect(SETTINGS_SECTIONS[3]?.id).toBe('reflection')
    expect(SETTINGS_SECTIONS[4]?.id).toBe('notifications')
  })

  it('Given the reflection section, should hold the lens row alone — the questions live only on You', () => {
    const section = SETTINGS_SECTIONS.find((s) => s.id === 'reflection')
    expect(section?.rows).toHaveLength(1)
    expect(section?.rows[0]?.kind).toBe('lens')
    expect(section?.rows.map((r) => r.kind)).not.toContain('questions')
  })
})

describe('[REFLECTION_LENS_OPTION_LABEL_KEY] lens ordering', () => {
  it('Given the label-key map, should stay member-for-member and in order with Models.REFLECTION_LENSES', () => {
    expect(Object.keys(REFLECTION_LENS_OPTION_LABEL_KEY)).toEqual([
      ...Models.REFLECTION_LENSES,
    ])
  })
})

describe('[SETTINGS_SECTIONS] notifications entry', () => {
  it('Given the notifications section, should carry master, the four triggers and the hour row, in order', () => {
    const section = SETTINGS_SECTIONS.find((s) => s.id === 'notifications')
    expect(section?.rows.map((r) => r.id)).toEqual([
      'master',
      'moon-phase',
      'moon-sign',
      'new-insight',
      'daily-reminder',
      'hour',
    ])
  })
})

describe('[SETTINGS_SECTIONS] birth entry', () => {
  it('Given the birth section, should expose one Astrology row and defer its details', () => {
    const section = SETTINGS_SECTIONS.find((s) => s.id === 'birth')
    expect(section?.rows.map((r) => r.id)).toEqual(['astrology'])
    expect(section?.rows.map((r) => r.kind)).toEqual(['astrology'])
    expect(section?.hintKey).toBeUndefined()
  })
})

describe('[SETTINGS_SECTIONS] section order', () => {
  it('Given the whole tree, should list all eleven sections in the shipped order', () => {
    expect(SETTINGS_SECTIONS.map((s) => s.id)).toEqual([
      'tides-plus',
      'account',
      'appearance',
      'reflection',
      'notifications',
      'sky',
      'birth',
      'data',
      'support',
      'legal',
      'session',
    ])
  })
})

describe('[SETTINGS_SECTIONS] data entry', () => {
  it('Given Your data, should place awareness between resurfacing and the dream journal, with export and delete still last', () => {
    const section = SETTINGS_SECTIONS.find((s) => s.id === 'data')
    expect(section?.rows.map((r) => r.id)).toEqual([
      'ai-reflections',
      'resurfacing',
      'awareness',
      'dream-journal',
      'apple-health',
      'export',
      'delete',
    ])
  })

  it('Given the dream journal row, should use the existing toggle-row pattern', () => {
    const row = SETTINGS_SECTIONS.find((s) => s.id === 'data')?.rows.find(
      (r) => r.id === 'dream-journal',
    )
    expect(row).toEqual({
      id: 'dream-journal',
      kind: 'data-toggle',
      toggleId: 'dreams',
      labelKey: 'you.data.dreams.label',
      promptKey: 'you.data.dreams.prompt',
    })
  })

  it('Given the awareness row, should use the existing toggle-row pattern', () => {
    const row = SETTINGS_SECTIONS.find((s) => s.id === 'data')?.rows.find(
      (r) => r.id === 'awareness',
    )
    expect(row).toEqual({
      id: 'awareness',
      kind: 'data-toggle',
      toggleId: 'awareness',
      labelKey: 'you.data.awareness.label',
      promptKey: 'you.data.awareness.prompt',
    })
  })

  it('Given the Apple Health row, should use the existing toggle-row pattern', () => {
    const row = SETTINGS_SECTIONS.find((s) => s.id === 'data')?.rows.find(
      (r) => r.id === 'apple-health',
    )
    expect(row).toEqual({
      id: 'apple-health',
      kind: 'data-toggle',
      toggleId: 'appleHealth',
      labelKey: 'you.data.health.label',
      promptKey: 'you.data.health.prompt',
    })
  })
})
