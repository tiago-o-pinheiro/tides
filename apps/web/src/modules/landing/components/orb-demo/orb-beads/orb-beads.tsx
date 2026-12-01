import { colors, dialGeometry } from '@/core/theme'
import { beadOpacity } from '../lib/bead-scrub'
import { ORB_LAYERS } from '../lib/orb-layers'
import { useBeadScrub } from '../orb-demo-island/hooks/use-bead-scrub'
import styles from './styles.module.css'

type OrbBeadsProps = {
  words: readonly string[]
  legend: string
  selectedSlot: number
  onSelect: (slot: number) => void
}

const BEAD_FLOOR = dialGeometry.beadOpacity.dark.floor
const RADIO_GROUP_NAME = 'orb-demo-word'

export const OrbBeads = ({ words, legend, selectedSlot, onSelect }: OrbBeadsProps) => {
  const scrubHandlers = useBeadScrub({ selectedSlot, onSelect })

  return (
    <fieldset className={styles.group}>
      <legend className={styles.hidden}>{legend}</legend>
      <div
        className={styles.track}
        style={{ width: dialGeometry.trackWidth, height: dialGeometry.beadCell }}
        {...scrubHandlers}
      >
        {words.map((word, slot) => {
          const selected = slot === selectedSlot
          const layer = ORB_LAYERS[slot]
          const dotScale = selected ? 1 : dialGeometry.restingBeadSize / dialGeometry.selectedBeadSize
          return (
            <label
              key={word}
              className={styles.cell}
              style={{
                left: slot * dialGeometry.beadCell,
                width: dialGeometry.beadCell,
                height: dialGeometry.beadCell,
              }}
            >
              <input
                className={styles.hidden}
                type="radio"
                name={RADIO_GROUP_NAME}
                value={slot}
                checked={selected}
                onChange={() => onSelect(slot)}
              />
              <span className={styles.hidden}>{word}</span>
              <span
                aria-hidden="true"
                className={styles.halo}
                style={{
                  width: dialGeometry.haloSize,
                  height: dialGeometry.haloSize,
                  opacity: selected ? dialGeometry.haloPeakOpacity : 0,
                  background: `radial-gradient(circle closest-side, ${layer?.halo.rgb ?? 'transparent'} 0%, transparent 100%)`,
                }}
              />
              <span
                aria-hidden="true"
                className={styles.dot}
                style={{
                  width: dialGeometry.selectedBeadSize,
                  height: dialGeometry.selectedBeadSize,
                  transform: `scale(${dotScale})`,
                  background: selected ? layer?.core : colors.text.primary,
                  opacity: beadOpacity(slot, selectedSlot, dialGeometry.distanceFalloff, BEAD_FLOOR),
                }}
              />
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}
