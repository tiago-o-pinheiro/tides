import { useEffect } from 'react'
import { TodayView } from '../../modules/tides/views'
import { useMoodSelection } from '../../modules/tides/state/mood-selection-context'

type TodayMoodConnectorProps = Omit<
  Parameters<typeof TodayView>[0],
  'mood' | 'setMood'
> & {
  onSelectionActiveChange?: (active: boolean) => void
}

export const TodayMoodConnector = ({
  onSelectionActiveChange,
  ...props
}: TodayMoodConnectorProps) => {
  const { mood, setMood } = useMoodSelection()
  const selectionActive = mood !== null

  useEffect(() => {
    onSelectionActiveChange?.(selectionActive)
  }, [selectionActive, onSelectionActiveChange])

  return <TodayView {...props} mood={mood} setMood={setMood} />
}
