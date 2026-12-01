import { createElement } from 'react'

const mockPrimitive = (name: string) => (props: Record<string, unknown>) =>
  createElement(name, props, (props as { children?: unknown }).children as never)

export const translateMock = () => ({ useTranslate: () => (key: string) => key })

export const reactNativeMock = () => ({
  View: mockPrimitive('View'),
  Text: mockPrimitive('Text'),
  Image: Object.assign(mockPrimitive('Image'), { getSize: () => {} }),
  PixelRatio: { get: () => 3 },
  StyleSheet: {
    create: (styleMap: unknown) => styleMap,
    absoluteFill: {},
    absoluteFillObject: {},
  },
})

export const reactNativeSvgMock = () => ({
  default: mockPrimitive('Svg'),
  Svg: mockPrimitive('Svg'),
  Circle: mockPrimitive('Circle'),
  Defs: mockPrimitive('Defs'),
  Mask: mockPrimitive('Mask'),
  Path: mockPrimitive('Path'),
  RadialGradient: mockPrimitive('RadialGradient'),
  Rect: mockPrimitive('Rect'),
  Stop: mockPrimitive('Stop'),
})

export const linearGradientMock = () => ({ LinearGradient: mockPrimitive('LinearGradient') })

export const viewShotMock = () => ({ captureRef: async () => 'file://mock' })

export const reanimatedMock = () => ({ Easing: { bezier: () => (t: number) => t } })

export const constellationFieldMock = () => ({
  ConstellationField: mockPrimitive('ConstellationField'),
})
