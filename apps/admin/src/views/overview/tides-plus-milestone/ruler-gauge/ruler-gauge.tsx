import type { CSSProperties, ReactNode } from 'react'
import type { GaugeTick } from '../milestone-math'
import './ruler-gauge.css'

interface RulerGaugeProps {
  label: string
  caption: ReactNode
  value: number
  ticks: readonly GaugeTick[]
}

const at = (fraction: number) => ({ '--at': fraction }) as CSSProperties

const edgeOf = (fraction: number): 'start' | 'end' | undefined => {
  if (fraction === 0) return 'start'
  if (fraction === 1) return 'end'
  return undefined
}

export const RulerGauge = ({ label, caption, value, ticks }: RulerGaugeProps) => (
  <div className="ruler-gauge">
    <p className="t-body ruler-gauge__caption">{caption}</p>
    <div className="ruler-gauge__scale" role="img" aria-label={label}>
      {ticks.map((tick) => (
        <span
          key={`tick-${tick.at}`}
          className={`ruler-gauge__tick${tick.major ? ' ruler-gauge__tick--major' : ''}`}
          style={at(tick.at)}
        />
      ))}
      <span className="ruler-gauge__marker" style={at(value)} />
      {ticks
        .filter((tick) => tick.label !== null)
        .map((tick) => (
          <span
            key={`label-${tick.at}`}
            className="ruler-gauge__label"
            data-edge={edgeOf(tick.at)}
            style={at(tick.at)}
            aria-hidden
          >
            {tick.label}
          </span>
        ))}
    </div>
  </div>
)
