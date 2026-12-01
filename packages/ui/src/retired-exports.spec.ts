import { existsSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it, vi } from 'vitest'

vi.mock('react-native-reanimated', () => ({ Easing: { bezier: () => (progress: number) => progress } }))

const here = (path: string) => fileURLToPath(new URL(path, import.meta.url).href)

import { sizes } from '@tides/styleguide'

describe('[retired page chrome]', () => {
  it('Given the floating control, should no longer export or ship the status scrim', () => {
    expect(readFileSync(here('./index.ts'), 'utf8')).not.toMatch(/StatusScrim|status-scrim/)
    expect(existsSync(here('./components/status-scrim'))).toBe(false)
  })

  it('Given the chrome fill hook, should have replaced the disc fade hook', () => {
    expect(existsSync(here('./components/icon-button/hooks/use-disc-fade.ts'))).toBe(false)
    expect(existsSync(here('./hooks/use-chrome-fill.ts'))).toBe(true)
  })

  it('Given the mask tokens, should no longer carry the chrome band', () => {
    expect(sizes.scrollEdgeMask).not.toHaveProperty('chromeBand')
  })
})
