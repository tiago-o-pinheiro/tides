export const EYEBROW_SCALE_CEILING = 1.6
export const BODY_SCALE_CEILING = 1.6

/**
 * Measured across every `PATTERN_COPY` leaf in all four locales against the
 * shipped Cormorant TTF at this plate's own measure: 4 lines at 100% on a
 * 393dp device and 5 on 320dp, 7 at the 160% ceiling on 393dp and 9 on 320dp
 * — see `finding-plate-width-budget.spec.ts`. A truncation guard that fires on
 * nobody at ordinary reading sizes, not a design target.
 *
 * It sits high next to `CONTACT_BODY_MAX_LINES` 5 because the pattern bodies
 * were authored as standalone sentences that must name their own condition,
 * having had nowhere else to say it. The number falls when the copy rewrite
 * lands. A locale reaching 10 is a content finding for the astrologer, never a
 * licence to lower the type size (TOKEN-SPEC §10.3).
 */
export const FINDING_BODY_MAX_LINES = 9
