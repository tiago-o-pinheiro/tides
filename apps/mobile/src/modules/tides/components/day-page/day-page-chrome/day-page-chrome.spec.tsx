import { describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

vi.mock('@tides/ui', () => ({
  IconButton: (props: Record<string, unknown>) => createElement('IconButton', props),
}))
vi.mock('../../page-back-pill', () => ({
  PageBackPill: (props: Record<string, unknown>) => createElement('PageBackPill', props),
}))
vi.mock('../../page-chrome-row', () => ({
  PageChromeRow: (props: Record<string, unknown>) =>
    createElement('PageChromeRow', props, (props as { children?: never }).children),
}))
vi.mock('../../../../language', () => ({ useTranslate: () => (key: string) => key }))

import { DayPageChrome } from './day-page-chrome'

const render = (props: Partial<Parameters<typeof DayPageChrome>[0]> = {}) => {
  let tree!: TestRenderer.ReactTestRenderer
  act(() => {
    tree = TestRenderer.create(
      createElement(DayPageChrome, { fromComposer: false, backLabel: 'Diario', onImage: false, onClose: vi.fn(), ...props }),
    )
  })
  return tree.root
}

describe('[DayPageChrome]', () => {
  it('Given a reopened day, should float a pill that names where back goes', () => {
    const root = render({ backLabel: 'Hoy' })

    expect(root.findByType('PageBackPill' as never).props).toMatchObject({ label: 'Hoy', onImage: false })
    expect(root.findAllByType('IconButton' as never)).toHaveLength(0)
  })

  it('Given a day opened from the composer, should float the close disc and no pill', () => {
    const root = render({ fromComposer: true })

    expect(root.findByType('IconButton' as never).props).toMatchObject({
      glyph: 'close',
      accessibilityLabel: 'day.close',
      floating: true,
    })
    expect(root.findAllByType('PageBackPill' as never)).toHaveLength(0)
  })

  it.each([true, false])('Given onImage %s, should pass it to the control so it flips with the cover', (onImage) => {
    expect(render({ onImage }).findByType('PageBackPill' as never).props.onImage).toBe(onImage)
    expect(render({ fromComposer: true, onImage }).findByType('IconButton' as never).props.onImage).toBe(onImage)
  })

  it('Given a tap, should call onClose', () => {
    const onClose = vi.fn()
    render({ onClose }).findByType('PageBackPill' as never).props.onPress()

    expect(onClose).toHaveBeenCalledTimes(1)
  })
})
