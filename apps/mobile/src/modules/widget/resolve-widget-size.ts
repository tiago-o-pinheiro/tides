export type WidgetSize = 'small' | 'medium' | 'large'

/**
 * Android's own nominal sizing — `70·n − 30` dp — puts a two-row widget at 110dp
 * and a three-row one at 180dp. The height threshold sits at the two-and-a-half
 * row mark so a launcher's reported dp, which is at or above nominal, lands on
 * the side its cell count intends.
 */
const SIZE_BREAKPOINT_DP = { width: 250, height: 145 } as const

export const resolveWidgetSize = (dimensions: { width: number; height: number }): WidgetSize => {
  if (dimensions.width < SIZE_BREAKPOINT_DP.width) return 'small'
  return dimensions.height < SIZE_BREAKPOINT_DP.height ? 'medium' : 'large'
}
