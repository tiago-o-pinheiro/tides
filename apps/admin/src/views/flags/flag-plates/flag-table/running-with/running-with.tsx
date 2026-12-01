import type { Models } from '@tides/models'
import { runningWith } from '../../../flag-text'
import './running-with.css'

interface RunningWithProps {
  effective: Models.AdminFlag['effective']
}

export const RunningWith = ({ effective }: RunningWithProps) => {
  const value = runningWith(effective)

  switch (value.kind) {
    case 'on':
      return <span className="running-with running-with--on">On</span>
    case 'off':
      return <span className="running-with running-with--off">Off</span>
    case 'text':
      return <span className="running-with__text">{value.text}</span>
    case 'unset':
      return <span className="running-with__unset">Not set</span>
  }
}
