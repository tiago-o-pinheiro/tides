import { describe, expect, it } from 'vitest'
import { getAllInsightTemplates } from '@tides/insights'
import type { CurrentMoonMoodTemplate, Lang } from '@tides/insights'

const REQUIRED_LANGS: Lang[] = ['en', 'es',  'pt-br']

describe('[current-moon-mood captionLine locale parity]', () => {
  it('Given every current-moon-mood template with a captionLine, should carry all three locales', () => {
    const templates = getAllInsightTemplates().filter(
      (template): template is CurrentMoonMoodTemplate => template.type === 'current-moon-mood',
    )

    const incomplete = templates
      .filter((template) => template.captionLine !== undefined)
      .flatMap((template) =>
        REQUIRED_LANGS.filter((lang) => template.captionLine?.[lang] === undefined).map(
          (lang) => `${template.id} is missing captionLine.${lang}`,
        ),
      )

    expect(incomplete).toEqual([])
  })
})
