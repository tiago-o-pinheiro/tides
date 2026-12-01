import { describe, expect, it, vi } from 'vitest'

vi.mock('react-native', () => ({
  StyleSheet: { create: (value: unknown) => value },
  Platform: { OS: 'ios', select: (options: Record<string, unknown>) => options.ios ?? options.default },
}))

vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (progress: number) => progress },
}))

import { personStyles } from './person-styles'

describe('[personStyles]', () => {
  it('Given two thread action buttons on a narrow layout, should let the row wrap', () => {
    expect(personStyles.threadActions).toMatchObject({ flexDirection: 'row', flexWrap: 'wrap' })
  })
})
