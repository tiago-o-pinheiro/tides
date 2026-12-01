import { Switch, type SwitchProps } from '@tides/ui'
import { useAmbientMotion } from '../../components/ambient-motion'

type AmbientSwitchProps = Omit<SwitchProps, 'motionAwake'>

export const AmbientSwitch = (props: AmbientSwitchProps) => {
  const motionAwake = useAmbientMotion()
  return <Switch {...props} motionAwake={motionAwake} />
}
