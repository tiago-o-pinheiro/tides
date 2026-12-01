import { describe, expect, it } from 'vitest'
import { keepsStoredDream, UNTRUNCATED_DREAM_MIN_APP_VERSION } from './_legacy-dream'
import { clientAppVersionAtLeast } from '../../../core/client-capability/client-capability'
const stored = 'a'.repeat(5000)
describe('legacy long dreams', () => {
  it('shares the unreleased 1.3.0 floor', () => {
    expect(UNTRUNCATED_DREAM_MIN_APP_VERSION).toBe('1.3.0')
  })
  it.each([499, 500])('preserves the exact %i cut for every client', (length) => {
    for (const capable of [false, true])
      expect(
        keepsStoredDream({
          stored,
          incoming: stored.slice(0, length),
          clientSendsUntruncatedDream: capable,
        }),
      ).toBe(true)
  })
  it.each([undefined, '1.2.0', 'unknown'])(
    'does not let version %s replace a long dream with any short edit',
    (version) => {
      const capable = clientAppVersionAtLeast(
        {
          clientCapabilities: {
            declared: true,
            features: new Set(),
            ...(version ? { appVersion: version } : {}),
          },
        },
        UNTRUNCATED_DREAM_MIN_APP_VERSION,
      )
      expect(capable).toBe(false)
      expect(
        keepsStoredDream({
          stored,
          incoming: 'a short edit',
          clientSendsUntruncatedDream: capable,
        }),
      ).toBe(true)
    },
  )
  it('allows capable deliberate shortening and all edits of short dreams', () => {
    expect(
      keepsStoredDream({ stored, incoming: 'a short edit', clientSendsUntruncatedDream: true }),
    ).toBe(false)
    expect(
      keepsStoredDream({
        stored: 'short',
        incoming: 'another',
        clientSendsUntruncatedDream: false,
      }),
    ).toBe(false)
  })
})
