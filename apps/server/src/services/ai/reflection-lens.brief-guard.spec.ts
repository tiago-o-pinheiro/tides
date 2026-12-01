import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { DAILY_SYSTEM_BASE, buildDailyExtractionRider, buildDailyPrompt } from './build-prompt'
import { buildMindsetExtractionRider, buildMindsetSystemMessage } from './build-mindset-prompt'
import { buildLensBlock } from './reflection-lens'
import { buildExtractionSystemMessage } from './build-extraction-prompt'
import { localeRegister } from './locale-register'

// Deterministic, header-anchored extraction: find the exact section heading,
// then take the very next fenced block after it. This survives line-number
// drift elsewhere in the brief and any prose the psychologist adds above the
// fence, and it fails loudly (not silently) if a heading or a closing fence
// ever goes missing — the whole point of this guard is that the brief and the
// shipped prompt text can never quietly diverge again.
const BRIEF_PATH = join(
  __dirname,
  '../../../../../.claude/design/daily-insight-depth-brief.md',
)
const REWRITE_PATH = join(
  __dirname,
  '../../../../../.claude/design/daily-insight-prompt-2026-10-07.md',
)

const nextFencedBlockAfter = (source: string, fromIndex: number): string => {
  const openIdx = source.indexOf('```', fromIndex)
  if (openIdx === -1) throw new Error('No opening fence found after the given position.')
  const contentStart = source.indexOf('\n', openIdx) + 1
  const closeIdx = source.indexOf('\n```', contentStart)
  if (closeIdx === -1) throw new Error('No closing fence found after the opening fence.')
  return source.slice(contentStart, closeIdx)
}

const fencedBlockAfterHeader = (source: string, header: string): string => {
  const headerIdx = source.indexOf(header)
  if (headerIdx === -1) throw new Error(`Section header not found in the brief: "${header}"`)
  return nextFencedBlockAfter(source, headerIdx + header.length)
}

const brief = readFileSync(BRIEF_PATH, 'utf-8')
const rewrite = readFileSync(REWRITE_PATH, 'utf-8')

const interpolate = (block: string, locale: 'en' | 'es' | 'pt-br'): string =>
  block
    .replace('${LANGUAGE_NAME[locale]}', { en: 'English', es: 'Spanish (es-ES)', 'pt-br': 'Brazilian Portuguese' }[locale])
    .replace('${localeRegister(locale)}', localeRegister(locale))

describe('[daily rewrite 2026-10-07] byte-guard against the psychologist\'s prompt file', () => {
  it.each(['en', 'es', 'pt-br'] as const)(
    'Given §1 (daily system base), should equal DAILY_SYSTEM_BASE(%s) byte-for-byte',
    (locale) => {
      const fromDoc = fencedBlockAfterHeader(rewrite, '## 1. `buildDailySystemBase(locale)`')
      expect(DAILY_SYSTEM_BASE(locale)).toBe(interpolate(fromDoc, locale))
    },
  )

  it('Given §3 (extraction rider), should equal buildDailyExtractionRider() byte-for-byte', () => {
    const fromDoc = fencedBlockAfterHeader(rewrite, '## 3. `buildDailyExtractionRider()`')
    expect(buildDailyExtractionRider()).toBe(fromDoc)
  })

  it.each([
    ['psychoanalysis', '### 4.1 `PSYCHOANALYSIS_STANCE_BLOCK`'],
    ['cbt', '### 4.2 `CBT_STANCE_BLOCK`'],
    ['neo-spiritual', '### 4.3 `NEO_SPIRITUAL_STANCE_BLOCK`'],
  ] as const)('Given §4 (%s stance block), should equal buildLensBlock byte-for-byte', (lens, header) => {
    expect(buildLensBlock(lens)).toBe(fencedBlockAfterHeader(rewrite, header))
  })

  it.each(['en', 'es', 'pt-br'] as const)(
    'Given §5 (mindset system base), should equal buildMindsetSystemMessage(%s) byte-for-byte',
    (locale) => {
      const fromDoc = fencedBlockAfterHeader(rewrite, '## 5. `buildMindsetSystemBase(locale)`')
      expect(buildMindsetSystemMessage(locale)).toBe(interpolate(fromDoc, locale))
    },
  )

  it('Given §6 (closing tail), should end every daily user message byte-for-byte', () => {
    const fromDoc = fencedBlockAfterHeader(rewrite, '## 6. `dailyClosingTail`')
    const prompt = buildDailyPrompt({
      isoDate: '2026-10-07',
      intensity: 3,
      descriptor: 'calm',
      reflection: 'a day',
      weather: null,
      moonPhase: null,
      themeTokens: null,
    })
    expect(prompt.endsWith(`\n\n${fromDoc}`)).toBe(true)
  })
})

describe('[reflection-lens] brief byte-guard (Phase 3 linguistic sweep, C4)', () => {

  it('Given brief §10.3b (mindset extraction rider), should equal buildMindsetExtractionRider() byte-for-byte', () => {
    const fromBrief = fencedBlockAfterHeader(
      brief,
      '### 10.3b Mindset path — the extraction rider (unconditional)',
    )
    expect(buildMindsetExtractionRider()).toBe(fromBrief)
  })

  it('Given brief §12.2 (the extraction system message), should equal buildExtractionSystemMessage() byte-for-byte', () => {
    const fromBrief = fencedBlockAfterHeader(brief, '### 12.2 The system message')
    expect(buildExtractionSystemMessage()).toBe(fromBrief)
  })

  it('Given brief §12.2b (the entry-labels extraction system message), should equal buildExtractionSystemMessage(true) byte-for-byte', () => {
    const fromBrief = fencedBlockAfterHeader(brief, '### 12.2b The system message, entry labels (v2)')
    expect(buildExtractionSystemMessage(true)).toBe(fromBrief)
  })
})
