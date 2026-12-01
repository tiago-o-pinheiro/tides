import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import {
  SUPPORTED_LOCALES,
  dictionaries,
  type TranslationKey,
} from '@tides/translations'
import {
  LEGAL_NOTICE_EFFECTIVE_AT,
  LEGAL_NOTICE_PUBLISHED_AT,
  LEGAL_NOTICE_VERSION,
} from './legal-notice'
import {
  LEGAL_NOTICE_BAND_BLOCK_ID,
  LEGAL_NOTICE_BLOCKS,
} from '../../common/components/legal-notice-modal/legal-notice-blocks'

const REPO_ROOT = new URL('../../../../../', import.meta.url).pathname

const LOCALE_HEADER_LABELS = {
  en: { version: 'Version', updated: 'Last updated' },
  es: { version: 'Versión', updated: 'Última actualización' },
  'pt-br': { version: 'Versão', updated: 'Última atualização' },
} as const

type LegalLocale = keyof typeof LOCALE_HEADER_LABELS
type LegalDocument = 'privacy' | 'terms'

const LEGAL_LOCALES = Object.keys(LOCALE_HEADER_LABELS) as readonly LegalLocale[]

const CONSTANT_SHAPE = /^privacy:(\d+\.\d+)\|terms:(\d+\.\d+)$/
const DOTTED_VERSION = /^\d+\.\d+(\.\d+)?$/
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/
const ISO_INSTANT = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/
const DOTTED_VERSION_ANYWHERE = /\d+\.\d+(?:\.\d+)?/g

const GROUP_LABEL_KEYS: Record<LegalDocument, TranslationKey> = {
  privacy: 'legal.notice.privacy.label',
  terms: 'legal.notice.terms.label',
}

const terminalVersionOf = (label: string): string => {
  const terminal = label.match(DOTTED_VERSION_ANYWHERE)?.pop()
  if (terminal === undefined) throw new Error(`"${label}" names no dotted version`)
  return terminal
}

const documentPath = (document: LegalDocument, locale: LegalLocale): string =>
  locale === 'en'
    ? `${REPO_ROOT}.claude/legal/${document}.md`
    : `${REPO_ROOT}.claude/legal/${locale}/${document}.md`

const readPublishedHeader = (document: LegalDocument, locale: LegalLocale) => {
  const path = documentPath(document, locale)
  const documentText = readFileSync(path, 'utf8')
  const labels = LOCALE_HEADER_LABELS[locale]

  const headerValue = (label: string): string => {
    const headerLine = documentText.match(new RegExp(`^\\*\\*${label}:\\*\\*[ \\t]*(.+)$`, 'm'))
    const value = headerLine?.[1]
    if (value === undefined) throw new Error(`${path} carries no "**${label}:**" header line`)
    return value.trim()
  }

  return {
    path,
    version: headerValue(labels.version),
    updated: headerValue(labels.updated),
  } as const
}

const majorMinorOf = (version: string, path: string): string => {
  expect(version, `${path} carries "${version}", which is not a dotted version`).toMatch(
    DOTTED_VERSION,
  )
  return version.split('.').slice(0, 2).join('.')
}

const constantSegmentFor = (document: LegalDocument): string => {
  const segments = LEGAL_NOTICE_VERSION.match(CONSTANT_SHAPE)
  const segment = document === 'privacy' ? segments?.[1] : segments?.[2]
  if (segment === undefined) {
    throw new Error(
      `LEGAL_NOTICE_VERSION "${LEGAL_NOTICE_VERSION}" names no ${document} major.minor`,
    )
  }
  return segment
}

const isRealIsoDate = (value: string): boolean =>
  ISO_DATE.test(value) && new Date(`${value}T00:00:00Z`).toISOString().startsWith(value)

describe('[legal-notice] LEGAL_NOTICE_VERSION against the published documents', () => {
  // Privacy §12's closing rule: a correction that does not change what is collected,
  // who processes it, or the user's rights "adds or increments a third digit" and
  // carries no in-app notice. So the constant names major.minor only, and a document
  // sitting at 1.5.1 while the constant reads privacy:1.5 is the rule working, not drift.
  it('Given the third-digit rule at the end of privacy §12, should name exactly a privacy and a terms major.minor — a patch digit written into the constant would announce a notice the rule says is not owed', () => {
    expect(LEGAL_NOTICE_VERSION).toMatch(CONSTANT_SHAPE)
  })

  it('Given the privacy policy is the document the notice announces, should carry its published major.minor — the constant was bumped to 1.4 and then 1.5 in commits that touched nothing else', () => {
    const published = readPublishedHeader('privacy', 'en')

    expect(constantSegmentFor('privacy')).toBe(majorMinorOf(published.version, published.path))
  })

  it('Given the terms are announced by the same constant, should carry their published major.minor', () => {
    const published = readPublishedHeader('terms', 'en')

    expect(constantSegmentFor('terms')).toBe(majorMinorOf(published.version, published.path))
  })
})

describe.each<LegalDocument>(['privacy', 'terms'])(
  '[legal-notice] %s across the four published locales',
  (document) => {
    it('Given every locale is served the same document, should carry one version across all four — a locale left behind at an older version is published text that contradicts the other three', () => {
      const versionsByPath = Object.fromEntries(
        LEGAL_LOCALES.map((locale) => {
          const published = readPublishedHeader(document, locale)
          return [published.path, published.version]
        }),
      )
      const english = readPublishedHeader(document, 'en')

      expect(versionsByPath).toEqual(
        Object.fromEntries(
          LEGAL_LOCALES.map((locale) => [documentPath(document, locale), english.version]),
        ),
      )
    })

    it('Given a published document states when it last changed, should carry one real ISO date across all three locales — the failure being guarded is the placeholder string that was served live for a day', () => {
      const datesByPath = Object.fromEntries(
        LEGAL_LOCALES.map((locale) => {
          const published = readPublishedHeader(document, locale)
          return [published.path, published.updated]
        }),
      )

      for (const [path, updated] of Object.entries(datesByPath)) {
        expect(isRealIsoDate(updated), `${path} carries "${updated}"`).toBe(true)
      }

      const english = readPublishedHeader(document, 'en')
      expect(datesByPath).toEqual(
        Object.fromEntries(
          LEGAL_LOCALES.map((locale) => [documentPath(document, locale), english.updated]),
        ),
      )
    })
  },
)

describe.each<LegalDocument>(['privacy', 'terms'])(
  '[legal-notice] LEGAL_NOTICE_VERSION against the %s clauses it acknowledges',
  (document) => {
    // The defect this guards: the constant was bumped to privacy:1.4 and then
    // privacy:1.5 in two commits that touched only the constant, so the body
    // still described 1.1-1.3 while a dismissal wrote an acknowledgement for
    // 1.5 — burning both notices with nothing failing anywhere.
    it('Given a dismissal keys the acknowledgement to this constant, should name the full published version in each shipped locale — a patch version omitted from the notice would misstate the document it describes', () => {
      const terminalByLocale = Object.fromEntries(
        SUPPORTED_LOCALES.map((locale) => [
          locale,
          terminalVersionOf(dictionaries[locale][GROUP_LABEL_KEYS[document]]),
        ]),
      )
      const published = readPublishedHeader(document, 'en')

      expect(terminalByLocale).toEqual(
        Object.fromEntries(
          SUPPORTED_LOCALES.map((locale) => [locale, published.version]),
        ),
      )
    })
  },
)

describe('[legal-notice] LEGAL_NOTICE_BLOCKS', () => {
  it('Given a notice dismissal covers email sign-in, should show both new clauses in their groups before deletion', () => {
    const ids = LEGAL_NOTICE_BLOCKS.map((block) => block.id)

    expect(ids.indexOf('legal.notice.privacy.email-auth')).toBe(
      ids.indexOf('legal.notice.privacy.free-while-small') + 1,
    )
    expect(ids.indexOf('legal.notice.terms.email-auth')).toBe(
      ids.indexOf('legal.notice.terms.grandfather') + 1,
    )
    expect(ids.indexOf('legal.notice.terms.email-auth')).toBe(
      ids.indexOf('legal.notice.deletion') - 1,
    )
    expect(
      LEGAL_NOTICE_BLOCKS.filter((block) => block.id.endsWith('email-auth')).map(
        (block) => block.role,
      ),
    ).toEqual(['clause', 'clause'])
  })

  it('Given questions are still dormant, should tell each locale that answers are conditional and none have been collected', () => {
    const dormantCopy = {
      en: ['may offer', 'not switched on at the moment', 'nothing has been answered'],
      es: ['puede ofrecerte', 'no están activadas', 'nadie ha respondido nada'],
      'pt-br': ['pode oferecer', 'não estão ligadas', 'nada foi respondido'],
    } as const

    for (const locale of SUPPORTED_LOCALES) {
      const copy = dictionaries[locale]['legal.notice.privacy.questions']
      for (const phrase of dormantCopy[locale]) expect(copy).toContain(phrase)
      expect(copy).not.toContain('**')
    }
  })

  it('Given the falloff band measures one block to size itself, should point at a clause — a group block would measure an 11pt eyebrow and halve the band at every font scale', () => {
    const bandBlock = LEGAL_NOTICE_BLOCKS.find(
      (block) => block.id === LEGAL_NOTICE_BAND_BLOCK_ID,
    )

    expect(bandBlock).toEqual({ id: LEGAL_NOTICE_BAND_BLOCK_ID, role: 'clause' })
  })

  it('Given every block renders its own translated string, should name a key each of the four dictionaries carries', () => {
    const missingByLocale = Object.fromEntries(
      SUPPORTED_LOCALES.map((locale) => [
        locale,
        LEGAL_NOTICE_BLOCKS.filter(
          (block) => dictionaries[locale][block.id] === undefined,
        ).map((block) => block.id),
      ]),
    )

    expect(missingByLocale).toEqual(
      Object.fromEntries(SUPPORTED_LOCALES.map((locale) => [locale, []])),
    )
  })
})

describe('[legal-notice] LEGAL_NOTICE_PUBLISHED_AT', () => {
  it('Given accounts are shown the notice only if they predate publication, should be a real UTC instant', () => {
    expect(LEGAL_NOTICE_PUBLISHED_AT).toMatch(ISO_INSTANT)
    expect(new Date(LEGAL_NOTICE_PUBLISHED_AT).toISOString()).toBe(
      LEGAL_NOTICE_PUBLISHED_AT.replace('Z', '.000Z'),
    )
  })

  it('Given a publication instant that has not happened yet shows the notice to everyone forever, should already be in the past — the far-future placeholder shipped for as long as nobody looked', () => {
    expect(Number.isFinite(LEGAL_NOTICE_EFFECTIVE_AT)).toBe(true)
    expect(LEGAL_NOTICE_EFFECTIVE_AT).toBeLessThan(Date.now())
  })
})
