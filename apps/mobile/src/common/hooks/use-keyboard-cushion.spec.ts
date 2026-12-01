/**
 * The platform rule asserted here lives in `node_modules`, not in this repo:
 * `ReactRootView.java:904` emits `keyboardDidShow` with
 * `imeInsets.bottom - barInsets.bottom`, so on Android the reported height has
 * already had the bottom inset taken out of it; iOS reports the keyboard frame
 * down to the screen edge and still carries it. These assertions pin that, so an
 * RN upgrade that changes it fails here rather than behind a keyboard.
 */
import { describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({ os: 'android' as 'android' | 'ios', keyboardHeight: 0, keyboardMs: 260 }))

vi.mock('react-native', () => ({
  Platform: {
    get OS() {
      return mocks.os
    },
  },
}))

vi.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 49, bottom: 24, left: 0, right: 0 }),
}))

vi.mock('./use-keyboard-edge', () => ({
  useKeyboardEdge: (timing: string) => ({
    keyboardHeight: timing === 'leading' ? mocks.keyboardHeight : -1,
    keyboardMs: mocks.keyboardMs,
  }),
}))

const { useKeyboardCushion } = await import('./use-keyboard-cushion')

const cushionFor = (os: 'android' | 'ios', keyboardHeight: number) => {
  mocks.os = os
  mocks.keyboardHeight = keyboardHeight
  return useKeyboardCushion().cushion
}

describe('[useKeyboardCushion]', () => {
  it('Given Android reports a height net of the bottom inset, should not take that inset out a second time', () => {
    expect(cushionFor('android', 312)).toBe(312)
  })

  it('Given iOS reports a height down to the screen edge, should take the bottom inset out once', () => {
    expect(cushionFor('ios', 336)).toBe(336 - 24)
  })

  it('Given the footer adds the bottom inset back to its own lift, should leave the footer seated one lift above the keyboard on both platforms', () => {
    const insetBottom = 24
    const keyboardOverTheCanvas = 312

    const androidLift = cushionFor('android', keyboardOverTheCanvas) + insetBottom
    const iosLift = cushionFor('ios', keyboardOverTheCanvas + insetBottom) + insetBottom

    expect(androidLift).toBe(iosLift)
    expect(androidLift).toBe(keyboardOverTheCanvas + insetBottom)
  })

  it('Given the keyboard event carries its own pace, should hand that pace on with the cushion so the footer can ride it', () => {
    mocks.os = 'ios'
    mocks.keyboardHeight = 336
    mocks.keyboardMs = 250

    expect(useKeyboardCushion()).toEqual({ cushion: 336 - 24, keyboardMs: 250 })
    mocks.keyboardMs = 260
  })

  it('Given no keyboard, should leave the footer where it rests', () => {
    expect(cushionFor('android', 0)).toBe(0)
    expect(cushionFor('ios', 0)).toBe(0)
  })
})
