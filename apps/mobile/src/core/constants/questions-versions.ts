import { type Models } from '@tides/models'

// The identity of the item set a stored response answered. It moves ONLY when a
// new consent moment is owed — an item added, an item removed, or a change to
// what an item asks (assessment §6.5, spec §16). A bump costs the user: everyone
// who already answered is asked again, because the old consent covered the old
// items and does not stretch.
//
// It carries exactly one number and never a second dotted digit. That is the
// LEGAL_NOTICE_VERSION rule transplanted: a value compared by equality has no
// room for a "small" bump, because every reader of the stored string would read
// a third digit as a different item set and re-ask for nothing.
export const QUESTION_ITEM_SET_VERSION = 'items:1'

// The identity of the consent wording a person agreed to. It moves when the
// substance of the plain block changes — any of the seven elements in assessment
// §6.1 — or when the label of the affirmative act stops stating the consent
// (§6.2). A bump means asking again. Same single-number rule, same reason.
//
// consent:2 → consent:3 → consent:4: two bumps on 2026-09-01, and the words
// moved in neither. Under consent:2 the block stood inside the flow, read weeks
// into using Tides, immediately before answering. consent:3 moved it into
// onboarding, under a heading, before the person had used Tides at all.
// consent:4 moves it back into the flow, where it stands again immediately
// before the first question — a different moment from onboarding, agreed to
// under different knowledge, and one version string may not name both. The
// fingerprint below moved with neither: the act changed, not the copy. It has
// been repinned once, for a terms.3 wording correction that left the substance
// of the block still.
//
// 🔴 On why consent:3's "last free bump" did not bind. That note said §5.8 makes
// any further bump a BLOCKED ACTION, because a bump re-asks everyone and no
// surface could re-ask an onboarded account. Neither half held here. The
// questionnaire merged dark: QUESTIONS_ENABLED has never been true in
// production, so no production account holds a consent:3 record and nothing is
// being re-asked. And the act now lives inside the flow, which is a surface that
// can ask — the re-ask problem §5.8 was written about no longer exists in the
// shape it described.
//
// 🔴 That window closes the day the flag is lit. From the first production
// account that records a decision, a bump is once again a BLOCKED ACTION: it
// would invalidate a consent that was really given, and the flow would have to
// re-ask a person who already answered. Do not read this paragraph as licence.
export const QUESTION_CONSENT_VERSION = 'consent:5'

// Pinned content identities of the EN copy each version above names. A
// fingerprint is an identity and never an ordering: it says *which* copy, never
// how much of anything. questions-versions.spec.ts recomputes both from the EN
// dictionary and fails when they drift.
//
// When that guard goes red, exactly one of two things is true and the author has
// to decide which:
//   - the change is material — bump the version above AND repin here, accepting
//     that everyone who already answered is asked again;
//   - the change is a wording correction that alters nothing about what is asked
//     or agreed to — repin here alone and leave the version still.
// What the consent act renders, named once so the pin and the surface cannot
// drift apart. `intro-surface.tsx` renders every key under the prefix and both
// decision keys; questions-versions.spec.ts hashes exactly that set, and
// intro-surface.spec.tsx asserts the surface shows exactly it.
//
// The surface's heading is deliberately NOT here. It is the flow's own title
// rather than part of the consent, and a heading is neither one of the seven
// elements of assessment §6.1 nor the label of the affirmative act (§6.2) —
// watching it would make an edit to the framing demand a consent bump, which
// §5.8 forbids outright.
export const QUESTION_CONSENT_TERMS_PREFIX = 'you.questions.terms.'
export const QUESTION_CONSENT_DECISION_KEYS = [
  'you.questions.intro.accept',
  'you.questions.intro.decline',
] as const

export const QUESTION_COPY_UNAUTHORED = 'unauthored'
export const QUESTION_ITEM_SET_FINGERPRINT: string =
  '1d4ff839279d5661bac7006dd8dd0b50384afbfc0d2672968b1203630108b290'
export const QUESTION_CONSENT_FINGERPRINT: string =
  '8675ae3bf8dc8f109a588cb8bf9d79982c9d72bf5bc13f498bbf73f5e92bf39d'

// Typed against the wire contract so the write path spreads these rather than
// authoring its own strings.
export const QUESTION_RESPONSE_VERSIONS: Pick<
  Models.RecordQuestionResponseInput,
  'itemSetVersion' | 'consentVersion'
> = {
  itemSetVersion: QUESTION_ITEM_SET_VERSION,
  consentVersion: QUESTION_CONSENT_VERSION,
}
