import { useRegenerateInsight } from './use-regenerate-insight'

export const useTodayDevRegenerate = (
  todayEntryId: string | undefined,
): (() => void) | undefined => {
  const regenerate = useRegenerateInsight()
  if (!__DEV__ || !todayEntryId) return undefined
  return () => {
    void regenerate.mutate({ moodEntryId: todayEntryId })
  }
}
