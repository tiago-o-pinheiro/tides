'use client'

import { useState } from 'react'
import { dialGeometry } from '@/core/theme'
import { OrbBeads } from '../orb-beads/orb-beads'
import { OrbSvg } from '../orb-svg/orb-svg'
import styles from './styles.module.css'

type OrbDemoIslandProps = {
  words: readonly string[]
  eyebrow: string
  legend: string
  initialSlot: number
}

export const OrbDemoIsland = ({ words, eyebrow, legend, initialSlot }: OrbDemoIslandProps) => {
  const [selectedSlot, setSelectedSlot] = useState(initialSlot)

  return (
    <div className={styles.island}>
      <div
        className={styles.stage}
        style={{ width: dialGeometry.nominalOrbSize, height: dialGeometry.nominalOrbSize }}
      >
        <OrbSvg selectedSlot={selectedSlot} />
      </div>
      <p className={styles.eyebrow}>{eyebrow}</p>
      <p className={styles.word} aria-live="polite">
        {words[selectedSlot]}
      </p>
      <OrbBeads words={words} legend={legend} selectedSlot={selectedSlot} onSelect={setSelectedSlot} />
    </div>
  )
}
