import { beforeEach, describe, expect, it, vi } from 'vitest'
import { sizes, spacing } from '@tides/styleguide'

const platform = vi.hoisted(() => ({ OS: 'android' as 'android' | 'ios' }))

vi.mock('react-native', () => ({
  get Platform() {
    return { OS: platform.OS }
  },
}))

vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (t: number) => t },
}))

const loadLayout = async () => {
  vi.resetModules()
  return import('./sheet-layout')
}

describe('[sheet-layout] tokens', () => {
  beforeEach(() => {
    platform.OS = 'android'
  })

  it.each([
    ['gesture', 24],
    ['three-button', 48],
    ['no', 0],
  ])(
    'Given Android with a %s navigation bar, should add back the inset its keyboard height leaves out',
    async (_bar, navigationInset) => {
      expect((await loadLayout()).keyboardTopOf(300, navigationInset)).toBe(300 + navigationInset)
    },
  )

  it('Given iOS, should take the keyboard height as the edge, which already reaches the screen bottom', async () => {
    platform.OS = 'ios'

    expect((await loadLayout()).keyboardTopOf(336, 34)).toBe(336)
  })

  it('Given the sheet, should read its footer padding and face ceiling from the styleguide', async () => {
    const layout = await loadLayout()

    expect(layout.FOOTER_PADDING_TOP).toBe(spacing[5])
    expect(layout.FACE_TEXT_FONT_SCALE_CEILING).toBe(sizes.fontScaleCeiling.display)
  })
})
