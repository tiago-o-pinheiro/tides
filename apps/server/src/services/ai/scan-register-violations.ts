import type { FastifyBaseLogger } from 'fastify'
import type { SupportedLocale } from '@tides/translations'
import {
  REGISTER_PHRASE_TABLE,
  type RegisterCheck,
  type RegisterRule,
} from './register-phrase-table'

// Weekly carries no mood entry, so it is identified by the window it belongs
// to. A union rather than a nullable id: neither surface should be able to log
// the other's identifier, or none at all.
export type RegisterSubject =
  | { surface: 'daily' | 'mindset'; moodEntryId: string }
  | { surface: 'weekly'; weeklyWindowKey: string }

export type RegisterViolation = {
  rule: RegisterRule
  check: RegisterCheck
  field: 'title' | 'body'
  phrase: string
}

export type ScanRegisterInput = {
  locale: SupportedLocale
  title: string
  body: string
}

const FIELDS = ['title', 'body'] as const

const firstMatch = (patterns: readonly RegExp[], text: string): string | null => {
  for (const pattern of patterns) {
    const match = pattern.exec(text)
    if (match) return match[0]
  }
  return null
}

export const scanRegisterViolations = (
  input: ScanRegisterInput,
): readonly RegisterViolation[] =>
  FIELDS.flatMap((field) =>
    REGISTER_PHRASE_TABLE[input.locale].flatMap((entry) => {
      const phrase = firstMatch(entry.patterns, input[field])
      return phrase === null ? [] : [{ rule: entry.rule, check: entry.check, field, phrase }]
    }),
  )

// Telemetry, never a gate (Tiago, 2026-08-20). The daily insight is the only
// per-user paid call in the product; swapping a generated, personal insight for
// canned prose because one word tripped is a worse outcome than the word. The
// caller emits this after the insight is already persisted.
export const logRegisterViolations = (
  input: ScanRegisterInput &
    RegisterSubject & {
      log?: FastifyBaseLogger | undefined
    },
): readonly RegisterViolation[] => {
  const violations = scanRegisterViolations(input)
  const subject =
    input.surface === 'weekly'
      ? { surface: input.surface, weeklyWindowKey: input.weeklyWindowKey }
      : { surface: input.surface, moodEntryId: input.moodEntryId }
  for (const violation of violations) {
    input.log?.warn(
      {
        event: 'ai.register.violation',
        ...subject,
        locale: input.locale,
        check: violation.check,
        rule: violation.rule,
        field: violation.field,
      },
      'Insight register violation; the insight ships unchanged',
    )
  }
  return violations
}
