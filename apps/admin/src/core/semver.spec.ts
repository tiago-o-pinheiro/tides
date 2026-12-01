import { describe, expect, it } from 'vitest'
import { newestFirst, releasesBehind } from './semver'

describe('[semver]', () => {
  it('Given builds, should order them newest first by number, not by text', () => {
    expect(newestFirst(['1.1.0', '1.10.0', '1.2.0', '1.1.0'])).toEqual(['1.10.0', '1.2.0', '1.1.0'])
  })

  it('Given a build, should count the newer releases seen', () => {
    expect(releasesBehind('1.1.0', ['1.1.0', '1.1.1', '1.1.2'])).toBe(2)
    expect(releasesBehind('1.1.2', ['1.1.0', '1.1.2'])).toBe(0)
  })
})
