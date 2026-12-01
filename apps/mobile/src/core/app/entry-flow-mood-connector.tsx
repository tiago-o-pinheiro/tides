import { EntryFlow } from '../../modules/tides/components/entry-flow'
import { useMoodSelection } from '../../modules/tides/state/mood-selection-context'

type EntryFlowMoodConnectorProps = Omit<Parameters<typeof EntryFlow>[0], 'initialMood'>

export const EntryFlowMoodConnector = (props: EntryFlowMoodConnectorProps) => {
  const { moodRef } = useMoodSelection()

  return <EntryFlow {...props} initialMood={moodRef.current} />
}
