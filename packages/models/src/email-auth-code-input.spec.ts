import { Value } from '@sinclair/typebox/value'
import { describe, expect, it } from 'vitest'
import { EMAIL_AUTH_CODE_LENGTH, EmailConfirmInput, EmailResetPasswordInput } from './types/auth'

// Checked against the shipped schemas' own code field rather than a whole
// payload, because the sibling email field carries `format: 'email'` and the
// formats are registered by the server, which this package cannot import.
const CODE_SCHEMAS = {
  EmailConfirmInput: EmailConfirmInput.properties.code,
  EmailResetPasswordInput: EmailResetPasswordInput.properties.code,
} as const

const digits = (count: number): string => '1'.repeat(count)

// The code's three bounds — minLength, maxLength and pattern — all have to
// agree on one number. Held apart, they can contradict each other into a
// schema nothing satisfies, which takes confirmation and password recovery
// down for everyone rather than degrading. Asserted by validating values, not
// by comparing the pattern string, so the test cannot simply restate whatever
// the pattern happens to say.
describe('[EmailAuthCodeInput] the code bounds agree on EMAIL_AUTH_CODE_LENGTH', () => {
  for (const [name, schema] of Object.entries(CODE_SCHEMAS)) {
    it(`Given a code of exactly EMAIL_AUTH_CODE_LENGTH digits, should validate against ${name}`, () => {
      const code = digits(EMAIL_AUTH_CODE_LENGTH)
      expect(
        Value.Check(schema, code),
        `${name} rejected "${code}", a code of the length the app actually issues`,
      ).toBe(true)
    })

    it(`Given a code one digit short, should be rejected by ${name}`, () => {
      expect(Value.Check(schema, digits(EMAIL_AUTH_CODE_LENGTH - 1))).toBe(false)
    })

    it(`Given a code one digit long, should be rejected by ${name}`, () => {
      expect(Value.Check(schema, digits(EMAIL_AUTH_CODE_LENGTH + 1))).toBe(false)
    })

    it(`Given a non-numeric code of the right length, should be rejected by ${name}`, () => {
      expect(Value.Check(schema, `${digits(EMAIL_AUTH_CODE_LENGTH - 1)}a`)).toBe(false)
    })
  }
})
