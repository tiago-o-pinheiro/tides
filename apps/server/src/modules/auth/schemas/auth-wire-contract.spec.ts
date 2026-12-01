import { Models } from '@tides/models'
import { describe, expect, it } from 'vitest'

// The field list every shipped 1.0.0 client parses. Adding email auth is
// additive by construction: a new endpoint and new nullable columns, never a
// new or renamed field here. A failure in this file means a client already in
// someone's pocket is about to lose content with no crash to show for it.
const SHIPPED_USER_FIELDS = [
  'aiReflectionsEnabled',
  'astrologyEnabled',
  'birthDate',
  'birthPlace',
  'birthPlaceLat',
  'birthPlaceLng',
  'birthTime',
  'createdAt',
  'email',
  'entryCount',
  'id',
  'isPremium',
  'language',
  'locationLabel',
  'locationLat',
  'locationLng',
  'name',
  'natalChart',
  'onboardedAt',
  'paywallEnabled',
  'questionsEnabled',
  'reflectionLens',
  'resurfacingEnabled',
  'theme',
  'trialEndsAt',
] as const

const ADDITIVE_USER_FIELDS = [
  'dreamJournalEnabled',
  'awarenessConsent',
  'awarenessOfferable',
  'awarenessIntroShown',
  'termsAcceptedVersion',
  'termsDeclinedAt',
  'voiceTranscribeEnabled',
] as const

describe('[wire contract] Models.User', () => {
  it('Given the shipped client, should still receive exactly the fields it reads', () => {
    expect(Object.keys(Models.User.properties).sort()).toEqual(
      [...SHIPPED_USER_FIELDS, ...ADDITIVE_USER_FIELDS].sort(),
    )
  })

  it('Given a field added after 1.1, should be optional so a cached 1.1 payload still decodes', () => {
    for (const field of ADDITIVE_USER_FIELDS) expect(Models.User.required).not.toContain(field)
    for (const field of SHIPPED_USER_FIELDS) expect(Models.User.required).toContain(field)
  })

  it('Given email auth, should leak none of its state onto the user payload', () => {
    const properties = Object.keys(Models.User.properties)

    expect(properties).not.toContain('hasPassword')
    expect(properties).not.toContain('passwordHash')
    expect(properties).not.toContain('passwordUpdatedAt')
    expect(properties).not.toContain('emailVerified')
    expect(properties).not.toContain('emailVerifiedAt')
  })
})

describe('[wire contract] Models.AuthSession', () => {
  it('Given the shipped client, should still receive exactly the session envelope it reads', () => {
    expect(Object.keys(Models.AuthSession.properties).sort()).toEqual([
      'accessToken',
      'refreshToken',
      'user',
    ])
  })
})
