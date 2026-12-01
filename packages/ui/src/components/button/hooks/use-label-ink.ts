import { useTheme } from '../../../hooks/use-theme'

export const useLabelInk = (disabled: boolean) => {
  const { colors } = useTheme()
  const ink = disabled ? colors.text.tertiary : colors.text.primary

  return { ink } as const
}
