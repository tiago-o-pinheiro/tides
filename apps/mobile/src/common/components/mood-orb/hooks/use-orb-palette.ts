import { byScheme, useTheme } from '@tides/ui/theme'

type MoodIdx = 0 | 1 | 2 | 3 | 4

const paletteByIndexFor = byScheme((colors) => ({
  0: colors.orb.tide,
  1: colors.orb.low,
  2: colors.orb.neutral,
  3: colors.orb.good,
  4: colors.orb.great,
}))

export const useOrbPalette = (moodIdx: MoodIdx | null) => {
  const { colors, scheme } = useTheme()
  const isSleeping = moodIdx === null
  const palette = isSleeping ? colors.orb.sleeping : paletteByIndexFor(scheme)[moodIdx]
  return { palette, isSleeping } as const
}
