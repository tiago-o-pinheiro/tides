import { describe, expect, it } from 'vitest'
import { buildReviewPlan, REVIEW_EMAIL, reviewDreamDayKeys } from './seed-app-review-plan'

const NOW = new Date('2026-10-15T12:00:00.000Z')

describe('[app review seed plan]', () => {
  it('fixes the production target to the existing App Store Connect login', () => {
    const plan = buildReviewPlan('postgresql://ignored:secret@review-db.example/tides', NOW)
    expect(plan.email).toBe(REVIEW_EMAIL)
    expect(plan.locale).toBe('en')
    expect(plan.days).toHaveLength(135)
    expect(plan.days[0]?.localDayKey).toBe('2025-10-15')
    expect(plan.days.at(-1)?.localDayKey).toBe('2026-10-13')
    expect(reviewDreamDayKeys(plan)).toEqual(['2026-10-06', '2026-09-22', '2026-08-25'])
  })

  it('allows only isolated local language variants', () => {
    const es = buildReviewPlan('postgresql://ignored:secret@localhost/tides', NOW, 'es')
    const pt = buildReviewPlan('postgresql://ignored:secret@localhost/tides', NOW, 'pt-br')
    expect(es.email).toBe('johndoe+review-es@tidesjournal.app')
    expect(pt.email).toBe('johndoe+review-pt-br@tidesjournal.app')
    expect(() => buildReviewPlan('postgresql://ignored:secret@review-db.example/tides', NOW, 'es'))
      .toThrow('--qa-locale is restricted')
  })

  it('binds confirmation to database, account, day and fixture count without exposing credentials', () => {
    const same = buildReviewPlan('postgresql://other:rotated@review-db.example/tides', NOW)
    const first = buildReviewPlan('postgresql://ignored:secret@review-db.example/tides', NOW)
    const anotherDb = buildReviewPlan('postgresql://ignored:secret@review-db.example/other', NOW)
    const anotherDay = buildReviewPlan('postgresql://ignored:secret@review-db.example/tides',
      new Date('2026-10-16T12:00:00.000Z'))
    expect(first.planId).toMatch(/^[a-f0-9]{16}$/)
    expect(first.planId).toBe(same.planId)
    expect(first.planId).not.toBe(anotherDb.planId)
    expect(first.planId).not.toBe(anotherDay.planId)
    expect(JSON.stringify(first)).not.toContain('secret')
  })
})
