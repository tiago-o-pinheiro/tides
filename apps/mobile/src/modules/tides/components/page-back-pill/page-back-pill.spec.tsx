import { describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

vi.mock('@tides/ui', () => ({
  BackPill: (props: Record<string, unknown>) => createElement('BackPill', props),
}))
vi.mock('../../../language', () => ({
  useTranslate: () => (key: string) => (key === 'theme.page.back' ? 'Volver' : key),
}))

import { PageBackPill } from './page-back-pill'

const render = (label: string, onImage?: boolean) => {
  let tree!: TestRenderer.ReactTestRenderer
  act(() => {
    tree = TestRenderer.create(
      createElement(PageBackPill, { label, onPress: vi.fn(), ...(onImage === undefined ? {} : { onImage }) }),
    )
  })
  return tree.root.findByType('BackPill' as never).props
}

describe('[PageBackPill]', () => {
  it.each(['Diario', 'Ecos', 'Hoy'])('Given the place %s, should say what a tap does as a hint', (label) => {
    expect(render(label)).toMatchObject({ label, accessibilityHint: 'Volver' })
  })

  it('Given the plain back label, should add no hint that repeats it', () => {
    expect(render('Volver')).not.toHaveProperty('accessibilityHint')
  })

  it('Given a cover, should pass onImage on', () => {
    expect(render('Diario', true).onImage).toBe(true)
  })
})
