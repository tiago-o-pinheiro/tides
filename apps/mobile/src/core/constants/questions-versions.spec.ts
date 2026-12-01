import { createHash } from 'node:crypto'
import { describe, expect, it } from 'vitest'
import { Models } from '@tides/models'
import { dictionaries, type TranslationKey } from '@tides/translations'
import {
  QUESTION_CONSENT_DECISION_KEYS,
  QUESTION_CONSENT_FINGERPRINT,
  QUESTION_CONSENT_TERMS_PREFIX,
  QUESTION_CONSENT_VERSION,
  QUESTION_COPY_UNAUTHORED,
  QUESTION_ITEM_SET_FINGERPRINT,
  QUESTION_ITEM_SET_VERSION,
  QUESTION_RESPONSE_VERSIONS,
} from './questions-versions'


// EN only, deliberately. A translator re-authoring the Spanish items does not
// change which items were asked — the item set is the structure, and EN is where
// it is authored (spec §14, §18.1). Hashing four locales would turn every locale
// pass into a false claim that the item set changed.
const ENGLISH_COPY = dictionaries.en

const ITEM_PREFIX = 'you.questions.item.'

// Imported, never restated. The consent act lives on the flow's intro surface
// (spec §5.5–§5.7), and the one way this guard can go quietly useless is by
// watching keys that surface stopped rendering — a marker that never fires reads
// as redundancy and is absence. The surface and the pin now read the same two
// exports, and intro-surface.spec.tsx closes the loop from the other end by
// asserting the surface renders exactly this set.
//
// The label of the affirmative act is part of what was consented to (§6.2): a
// control relabelled from "Yes — keep my answers" to "Continue" is a different
// consent, and a terms-only pin would not see it.
const CONSENT_PREFIX = QUESTION_CONSENT_TERMS_PREFIX
const CONSENT_DECISION_KEYS: readonly string[] = QUESTION_CONSENT_DECISION_KEYS

type CopyEntry = readonly [key: string, text: string]

const fingerprintOf = (entries: readonly CopyEntry[]): string =>
  createHash('sha256')
    .update(JSON.stringify([...entries].sort(([left], [right]) => left.localeCompare(right))))
    .digest('hex')

const entriesUnder = (prefix: string): CopyEntry[] =>
  Object.entries(ENGLISH_COPY).filter(([key]) => key.startsWith(prefix))

const namedEntries = (keys: readonly string[]): CopyEntry[] =>
  keys
    .filter((key) => ENGLISH_COPY[key as TranslationKey] !== undefined)
    .map((key) => [key, ENGLISH_COPY[key as TranslationKey]] as CopyEntry)

const itemEntries = entriesUnder(ITEM_PREFIX)
const consentEntries = [...entriesUnder(CONSENT_PREFIX), ...namedEntries(CONSENT_DECISION_KEYS)]

const itemCopyIsAuthored = itemEntries.length > 0
const consentCopyIsAuthored = consentEntries.length > 0

const REPIN_ITEMS =
  'The EN item copy changed. If an item was added, an item was removed, or what an item asks changed, bump QUESTION_ITEM_SET_VERSION as well — that asks everyone who already answered for consent again. If it is a wording correction that changes nothing about what is asked, repin alone and leave the version still.'
const REPIN_CONSENT =
  'The EN consent copy changed. If any of the seven elements of assessment §6.1 changed substance, or the accept label stopped stating the consent, bump QUESTION_CONSENT_VERSION as well — that asks everyone who already consented again. If it is a wording correction, repin alone and leave the version still.'

const maxLengthOf = (field: 'itemSetVersion' | 'consentVersion'): number =>
  Models.RecordQuestionResponseInput.properties[field].maxLength ?? 0

describe('[questions-versions] the pair the write path sends', () => {
  it('Given a stored row must be able to say which items were answered and which wording was agreed to, should carry both identifiers non-empty — these landed as wire fields with no producer, and the first client to find them empty would invent them', () => {
    expect(QUESTION_RESPONSE_VERSIONS).toEqual({
      itemSetVersion: QUESTION_ITEM_SET_VERSION,
      consentVersion: QUESTION_CONSENT_VERSION,
    })
    expect(QUESTION_ITEM_SET_VERSION.length).toBeGreaterThan(0)
    expect(QUESTION_CONSENT_VERSION.length).toBeGreaterThan(0)
  })

  it('Given the column the server writes is bounded, should fit inside the schema it is sent to', () => {
    expect(QUESTION_ITEM_SET_VERSION.length).toBeLessThanOrEqual(maxLengthOf('itemSetVersion'))
    expect(QUESTION_CONSENT_VERSION.length).toBeLessThanOrEqual(maxLengthOf('consentVersion'))
  })

  it('Given a value compared by equality has no room for a non-material digit, should carry exactly one number each — the LEGAL_NOTICE_VERSION trap, where a third digit re-showed the notice to everyone for nothing', () => {
    expect(QUESTION_ITEM_SET_VERSION).toMatch(/^items:\d+$/)
    expect(QUESTION_CONSENT_VERSION).toMatch(/^consent:\d+$/)
  })
})

describe('[questions-versions] the EN item copy behind QUESTION_ITEM_SET_VERSION', () => {
  it('Given a fingerprint pinned beside an empty key set is a guard that passes because it found nothing, should hold the sentinel while the copy is unauthored and a real fingerprint the moment it lands', () => {
    if (!itemCopyIsAuthored) {
      expect(
        QUESTION_ITEM_SET_FINGERPRINT,
        `No ${ITEM_PREFIX}* key exists yet, so there is nothing to pin. Leave the sentinel until the EN item copy lands.`,
      ).toBe(QUESTION_COPY_UNAUTHORED)
      return
    }
    expect(
      QUESTION_ITEM_SET_FINGERPRINT,
      `The EN item copy has landed. Pin QUESTION_ITEM_SET_FINGERPRINT to '${fingerprintOf(itemEntries)}'.`,
    ).not.toBe(QUESTION_COPY_UNAUTHORED)
  })

  it.skipIf(!itemCopyIsAuthored)(
    'Given the EN item copy has landed and the version names the items a person saw, should match the pinned fingerprint — copy edited under a version that stayed still makes a stored row claim someone consented to items they were never shown',
    () => {
      expect(fingerprintOf(itemEntries), REPIN_ITEMS).toBe(QUESTION_ITEM_SET_FINGERPRINT)
    },
  )
})

describe('[questions-versions] the EN consent copy behind QUESTION_CONSENT_VERSION', () => {
  it('Given a guard that watches keys by name, should be watching keys that still exist — the sentinel branch only protects an unpinned fingerprint, and a pinned one paired with a stale prefix is a guard that can never fire', () => {
    expect(entriesUnder(CONSENT_PREFIX).length).toBeGreaterThan(0)
    for (const key of CONSENT_DECISION_KEYS) {
      expect(ENGLISH_COPY[key as TranslationKey], `${key} is fingerprinted but no longer exists`).toBeDefined()
    }
  })

  it('Given a fingerprint pinned beside an empty key set is a guard that passes because it found nothing, should hold the sentinel while the copy is unauthored and a real fingerprint the moment it lands', () => {
    if (!consentCopyIsAuthored) {
      expect(
        QUESTION_CONSENT_FINGERPRINT,
        `No ${CONSENT_PREFIX}* key exists yet, so there is nothing to pin. Leave the sentinel until the EN consent block lands.`,
      ).toBe(QUESTION_COPY_UNAUTHORED)
      return
    }
    expect(
      QUESTION_CONSENT_FINGERPRINT,
      `The EN consent copy has landed. Pin QUESTION_CONSENT_FINGERPRINT to '${fingerprintOf(consentEntries)}'.`,
    ).not.toBe(QUESTION_COPY_UNAUTHORED)
  })

  it.skipIf(!consentCopyIsAuthored)(
    'Given the EN consent block has landed and the record is meant to say what a person read, should match the pinned fingerprint — wording changed under a version that stayed still is a record of a consent nobody gave',
    () => {
      expect(fingerprintOf(consentEntries), REPIN_CONSENT).toBe(QUESTION_CONSENT_FINGERPRINT)
    },
  )
})

describe('[questions-versions] fingerprintOf', () => {
  const authored: CopyEntry[] = [
    ['you.questions.item.tempo.prompt', 'How have your days been moving?'],
    ['you.questions.item.tempo.option.slow', 'slowly'],
    ['you.questions.item.weight.prompt', 'How have your days been sitting?'],
  ]

  it('Given the same copy in a different key order, should be the same identity — a dictionary reordering is not a new item set', () => {
    expect(fingerprintOf([...authored].reverse())).toBe(fingerprintOf(authored))
  })

  it('Given one prompt reworded, should be a different identity', () => {
    const reworded = authored.map(([key, text]): CopyEntry =>
      key === 'you.questions.item.tempo.prompt' ? [key, 'How have your days felt?'] : [key, text],
    )

    expect(fingerprintOf(reworded)).not.toBe(fingerprintOf(authored))
  })

  it('Given one option label reworded, should be a different identity — an option is the thing the person actually chose', () => {
    const reworded = authored.map(([key, text]): CopyEntry =>
      key === 'you.questions.item.tempo.option.slow' ? [key, 'at a slow pace'] : [key, text],
    )

    expect(fingerprintOf(reworded)).not.toBe(fingerprintOf(authored))
  })

  it('Given an item removed entirely, should be a different identity rather than throw — the guard must not assume how many items there are', () => {
    const withoutWeight = authored.filter(
      ([key]) => !key.startsWith('you.questions.item.weight.'),
    )

    expect(fingerprintOf(withoutWeight)).not.toBe(fingerprintOf(authored))
  })

  it('Given a label moved onto another item, should be a different identity — the same words under a different prompt are different items', () => {
    const moved: CopyEntry[] = [
      ['you.questions.item.movement.option.slow', 'slowly'],
      ...authored.filter(([key]) => key !== 'you.questions.item.tempo.option.slow'),
    ]

    expect(fingerprintOf(moved)).not.toBe(fingerprintOf(authored))
  })

  it('Given no copy at all, should be the identity of an empty set — the sentinel exists because this value is a real hash and would pass a comparison vacuously', () => {
    expect(fingerprintOf([])).not.toBe(QUESTION_COPY_UNAUTHORED)
  })
})
