import { describe, expect, it } from 'vitest'
import { buildIosAstroQaPlan, IOS_ASTRO_QA_EMAIL } from './seed-ios-astro-qa-plan'

describe('[iOS astrology QA fixture plan]', () => {
  it('is restricted to one synthetic account and local PostgreSQL', () => {
    const plan = buildIosAstroQaPlan('postgresql://ignored:secret@postgres:5432/tides')
    expect(plan.email).toBe(IOS_ASTRO_QA_EMAIL)
    expect(plan.planId).toMatch(/^[a-f0-9]{16}$/)
    expect(() => buildIosAstroQaPlan('postgresql://ignored:secret@production.example/tides'))
      .toThrow('local PostgreSQL host')
  })

  it('binds confirmation to the database without disclosing credentials', () => {
    const first = buildIosAstroQaPlan('postgresql://first:secret@localhost:5479/tides')
    const rotated = buildIosAstroQaPlan('postgresql://other:changed@localhost:5479/tides')
    const otherDb = buildIosAstroQaPlan('postgresql://first:secret@localhost:5479/other')
    expect(first.planId).toBe(rotated.planId)
    expect(first.planId).not.toBe(otherDb.planId)
    expect(JSON.stringify(first)).not.toContain('secret')
  })
})
