import type { SettingsRow, SettingsSectionDescriptor } from './settings-sections.types'

type FilterSettingsSectionsInput = {
  sections: readonly SettingsSectionDescriptor[]
  paywallEnabled: boolean
  astrologyCarried: boolean
}

const isAstrologyRow = (row: SettingsRow): boolean =>
  row.kind === 'astrology' || (row.kind === 'trigger' && row.prefKey === 'moonSign')

export const filterSettingsSections = ({
  sections,
  paywallEnabled,
  astrologyCarried,
}: FilterSettingsSectionsInput): readonly SettingsSectionDescriptor[] =>
  sections
    .filter((section) => paywallEnabled || section.id !== 'tides-plus')
    .map((section) =>
      astrologyCarried
        ? section
        : { ...section, rows: section.rows.filter((row) => !isAstrologyRow(row)) },
    )
    .filter((section) => section.rows.length > 0)
