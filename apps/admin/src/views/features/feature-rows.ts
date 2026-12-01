import type { Models } from '@tides/models'
import { capitalizeFirst, countNoun, formatLanguageName } from '../../core/format'
import type { CategoryBar } from '../../ui/category-bars'

type Count = Models.AdminSuppressibleCount

export interface OptInRow {
  key: string
  name: string
  note: string
  defaultText: string
  on: Count
  outOf: number
}

const shown = (count: number): Count => ({ suppressed: false, count })

const switchedOffNote = (off: number): string =>
  off <= 0 ? 'No one has switched it off.' : `${countNoun(off, 'person', 'people')} switched it off.`

export const optInRows = (features: Models.AdminFeatures): OptInRow[] => [
  {
    key: 'astrology',
    name: 'Astrology layer',
    defaultText: 'Off',
    on: shown(features.astrologyEffective),
    outOf: features.accounts,
    note:
      features.astrologyIncomplete > 0
        ? `Effective: opted in, with complete birth data. ${features.astrologyIncomplete} more asked but ${features.astrologyIncomplete === 1 ? 'has' : 'have'} gaps.`
        : 'Effective: opted in, with complete birth data.',
  },
  {
    key: 'ai-reflections',
    name: 'AI reflections',
    defaultText: 'On',
    on: shown(features.aiReflectionsEnabled),
    outOf: features.accounts,
    note: switchedOffNote(features.accounts - features.aiReflectionsEnabled),
  },
  {
    key: 'resurfacing',
    name: 'Resurfacing',
    defaultText: 'On',
    on: shown(features.resurfacingEnabled),
    outOf: features.accounts,
    note: switchedOffNote(features.accounts - features.resurfacingEnabled),
  },
  {
    key: 'dream-journal',
    name: 'Dream journal',
    defaultText: 'Off',
    on: shown(features.dreamJournalEnabled),
    outOf: features.accounts,
    note: 'Switched on in Settings.',
  },
  {
    key: 'awareness',
    name: 'Awareness',
    defaultText: 'Off',
    on: features.awarenessConsent.granted,
    outOf: features.accounts,
    note: 'Consent given and still on.',
  },
  {
    key: 'founding-member',
    name: 'Founding member',
    defaultText: 'While free',
    on: shown(features.foundingMembers),
    outOf: features.accounts,
    note: 'Joined while Tides+ was off, and keeps everything for good.',
  },
]

export const termsVersionText = (currentVersion: string): string =>
  currentVersion
    .split('|')
    .map((part) => {
      const [document = '', version = ''] = part.split(':')
      return `${capitalizeFirst(document)} ${version}`.trim()
    })
    .join(', ')

const LENS_LABELS: Readonly<Record<string, string>> = {
  gestalt: 'Gestalt',
  'neo-spiritual': 'Neo-spiritual',
  psychoanalysis: 'Psychoanalytic',
  cbt: 'CBT',
}

export const lensRows = (lenses: readonly Models.AdminKeyCount[]): CategoryBar[] =>
  lenses.map((lens) => ({ key: lens.key, label: LENS_LABELS[lens.key] ?? lens.key, count: lens.count, tone: 'data-1' }))

export const languageRows = (languages: readonly Models.AdminKeyCount[]): CategoryBar[] =>
  languages.map((language) => ({
    key: language.key,
    label: formatLanguageName(language.key),
    count: language.count,
    tone: 'data-1',
  }))
