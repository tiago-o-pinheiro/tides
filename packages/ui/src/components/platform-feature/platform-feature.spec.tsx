import { describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { type PlatformFeatureName } from '@tides/models'

const platform = vi.hoisted(() => ({ OS: 'android' as string }))

vi.mock('react-native', () => ({ Platform: platform }))

import { PlatformFeature } from './platform-feature'

const renderOn = (os: string, name: PlatformFeatureName) => {
  platform.OS = os
  let renderer!: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(
      createElement(PlatformFeature, { name, children: createElement('Gated') }),
    )
  })
  return renderer
}

describe('[PlatformFeature]', () => {
  it('Given a feature the platform carries, should render its children', () => {
    expect(renderOn('ios', 'appleHealth').root.findAllByType('Gated' as never)).toHaveLength(1)
  })

  it('Given a feature the platform does not carry, should render nothing at all', () => {
    const renderer = renderOn('android', 'appleHealth')
    expect(renderer.root.findAllByType('Gated' as never)).toHaveLength(0)
    expect(renderer.toJSON()).toBeNull()
  })

  it('Given dreams on either store platform, should render its children', () => {
    expect(renderOn('android', 'dreams').root.findAllByType('Gated' as never)).toHaveLength(1)
    expect(renderOn('ios', 'dreams').root.findAllByType('Gated' as never)).toHaveLength(1)
  })
})
