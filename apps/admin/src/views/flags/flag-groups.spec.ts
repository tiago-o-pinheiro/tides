import type { Models } from '@tides/models'
import { describe, expect, it } from 'vitest'
import { FLAG_GROUPS, UNGROUPED, flagsIn } from './flag-groups'

const flag = (env: string): Models.AdminFlag => ({
  key: env.toLowerCase(),
  env,
  type: 'boolean',
  default: false,
  effective: false,
  source: 'default',
  class: 'editable',
  meaning: '',
  lockedReason: null,
})

const groupTitled = (title: string) => {
  const group = FLAG_GROUPS.find((candidate) => candidate.title === title)
  if (group === undefined) throw new Error(`No group titled ${title}`)
  return group
}

describe('[flag groups]', () => {
  it('Given flags in server order, should list a group in its own drawn order', () => {
    const flags = [flag('TIDES_PLUS_GLIMPSE_ENABLED'), flag('TIDES_PLUS_PAYWALL_ENABLED'), flag('TIDES_PLUS_FREE_WHILE_SMALL')]
    expect(flagsIn(groupTitled('Tides+ and money'), flags).map((row) => row.env)).toEqual([
      'TIDES_PLUS_FREE_WHILE_SMALL',
      'TIDES_PLUS_PAYWALL_ENABLED',
      'TIDES_PLUS_GLIMPSE_ENABLED',
    ])
  })

  it('Given a group the server reports nothing for, should come back empty', () => {
    expect(flagsIn(groupTitled('Release constants'), [flag('AWARENESS_ENABLED')])).toEqual([])
  })

  it('Given a flag no group names, should still show it under other settings', () => {
    const flags = [flag('AWARENESS_ENABLED'), flag('SOMETHING_NEW')]
    expect(flagsIn(UNGROUPED, flags).map((row) => row.env)).toEqual(['SOMETHING_NEW'])
  })

  it('Given every group, should never name the same setting twice', () => {
    const envs = FLAG_GROUPS.flatMap((group) => group.envs)
    expect(new Set(envs).size).toBe(envs.length)
  })
})
