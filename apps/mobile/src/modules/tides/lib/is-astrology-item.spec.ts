import { describe, expect, it } from 'vitest'
import { type Models } from '@tides/models'
import { getAllInsightTemplates } from '@tides/insights'
import { TEST_MANIFEST } from '@tides/patterns'
import {
  ASTROLOGY_PATTERN_TEMPLATE_IDS,
  SKY_ONLY_PATTERN_TEMPLATE_IDS,
  isAstrologyItem,
  isAstrologyTemplateId,
} from './is-astrology-item'

const itemWith = (templateId?: string): Pick<Models.InsightItem, 'contextJson'> =>
  templateId === undefined ? {} : { contextJson: { templateId } }

describe('[isAstrologyItem]', () => {
  it('Given any catalog template, should classify it as astrology', () => {
    const templates = getAllInsightTemplates()
    expect(templates.length).toBeGreaterThan(0)
    const unclassified = templates.filter((template) => !isAstrologyTemplateId(template.id))
    expect(unclassified.map((template) => template.id)).toEqual([])
  })

  it('Given every pattern in the manifest, should classify astro-tier as astrology and the rest as sky-only', () => {
    const astroIds = TEST_MANIFEST.filter((entry) => entry.tier === 'astro').map((e) => e.templateId)
    const skyIds = TEST_MANIFEST.filter((entry) => entry.tier !== 'astro').map((e) => e.templateId)
    expect([...astroIds].sort()).toEqual([...ASTROLOGY_PATTERN_TEMPLATE_IDS].sort())
    expect([...skyIds].sort()).toEqual([...SKY_ONLY_PATTERN_TEMPLATE_IDS].sort())
    for (const id of astroIds) expect(isAstrologyItem(itemWith(id))).toBe(true)
    for (const id of skyIds) expect(isAstrologyItem(itemWith(id))).toBe(false)
  })

  it('Given a moon phase pattern, should keep it as sky-only', () => {
    expect(isAstrologyItem(itemWith('pattern-moon-phase'))).toBe(false)
  })

  it('Given an item with no template id or no context, should not call it astrology', () => {
    expect(isAstrologyItem(itemWith())).toBe(false)
    expect(isAstrologyItem({ contextJson: {} })).toBe(false)
  })
})
