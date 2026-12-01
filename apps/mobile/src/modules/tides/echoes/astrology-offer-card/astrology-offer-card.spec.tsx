import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const env = vi.hoisted(() => ({ visible: true, open: vi.fn(), dismiss: vi.fn() }))
vi.mock('react-native', () => ({
  View: 'View', Text: 'Text', StyleSheet: { create: (value: unknown) => value },
}))
vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (value: number) => value },
  default: { View: (props: { children?: ReactNode }) => createElement('AnimatedView', props, props.children) },
}))
vi.mock('@tides/ui', () => ({  Button: 'Button',
 Plate: 'Plate', QuietAction: 'QuietAction' }))
vi.mock('@tides/ui/theme', async () => {
  const { darkColors } = await import('@tides/styleguide')
  return { useTheme: () => ({ colors: darkColors, scheme: 'dark' }), byScheme: (make: (colors: unknown) => unknown) => () => make(darkColors) }
})
vi.mock('../../../../common/components', () => ({}))
vi.mock('../../../../common/components/astro-art', () => ({ AstroArt: 'AstroArt' }))
vi.mock('../../../../common/hooks/use-capped-line-height', () => ({ useCappedLineHeight: (value: number) => value }))
vi.mock('../../../language', () => ({ useTranslate: () => (key: string) => key }))
vi.mock('./hooks/use-astrology-offer', () => ({
  useAstrologyOffer: () => ({ visible: env.visible, open: env.open, dismiss: env.dismiss }),
}))
import { AstrologyOfferCard } from './astrology-offer-card'

const mount = (motion?: { entering: unknown }) => {
  let tree!: TestRenderer.ReactTestRenderer
  act(() => {
    tree = TestRenderer.create(
      createElement(AstrologyOfferCard, { patternPresent: false, onOpenAstrology: vi.fn(), motion: motion as never }),
    )
  })
  return tree
}

beforeEach(() => { env.visible = true })

describe('[AstrologyOfferCard]', () => {
  it('Given the offer is not visible, should render nothing at all', () => {
    env.visible = false
    expect(mount({ entering: 'rise' }).toJSON()).toBeNull()
  })

  it('Given the offer is visible, should carry the given motion on its own root', () => {
    const tree = mount({ entering: 'rise' })
    expect(tree.root.findByType('AnimatedView' as never).props.entering).toBe('rise')
    expect(tree.root.findAllByType('Plate' as never)).toHaveLength(1)
  })

  it('Given the decline action inside the plate, should take the tertiary ink made for the card', () => {
    const decline = mount({ entering: 'rise' }).root.findByType('QuietAction' as never)
    expect(decline.props).toMatchObject({ tone: 'tertiary', surface: 'plate', label: 'echoes.astro.not-now' })
  })

  it('Given the offer is visible, should show the oferta art, eyebrow, title, body and both actions, with no glyph', () => {
    const root = mount({ entering: 'rise' }).root
    expect(root.findByType('AstroArt' as never).props).toMatchObject({ artKey: 'oferta', topOnly: true })
    const texts = root.findAllByType('Text' as never).map((node) => node.props.children)
    expect(texts).toEqual(['echoes.astro.eyebrow', 'echoes.astro.title', 'echoes.astro.body'])
    expect(root.findByType('Button' as never).props.label).toBe('echoes.astro.add')
    expect(root.findAllByType('Glyph' as never)).toHaveLength(0)
    expect(root.findAllByType('MoonOrb' as never)).toHaveLength(0)
  })

  it('Given either action, should hand the press to the unchanged offer hook', () => {
    const root = mount({ entering: 'rise' }).root
    root.findByType('Button' as never).props.onPress()
    root.findByType('QuietAction' as never).props.onPress()
    expect(env.open).toHaveBeenCalledTimes(1)
    expect(env.dismiss).toHaveBeenCalledTimes(1)
  })
})
