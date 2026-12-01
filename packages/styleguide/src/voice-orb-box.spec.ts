import { describe, expect, it } from 'vitest'
import { voiceMotion } from './motion-values'
import { sizes } from './sizes'

describe('[voice orb box]', () => {
  it('Given the full swell, should keep the disc inside its reserved box so the status line never moves', () => {
    expect(sizes.voice.orb * (1 + voiceMotion.bodySwell)).toBeLessThanOrEqual(sizes.voice.orbBox)
  })
})
