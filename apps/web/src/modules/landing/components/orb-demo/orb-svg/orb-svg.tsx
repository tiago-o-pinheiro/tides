import { colors, dialGeometry, orbGeometry } from '@/core/theme'
import { ORB_LAYERS, glowStopsFor } from '../lib/orb-layers'
import styles from './styles.module.css'

type OrbSvgProps = {
  selectedSlot: number
}

const GLOW_SIZE = dialGeometry.nominalOrbSize * orbGeometry.glowSizeMultiplier
const GLOW_CENTRE = GLOW_SIZE / 2
const DISC_SIZE = dialGeometry.nominalOrbSize * (1 - orbGeometry.discInset * 2)
const DISC_ORIGIN = GLOW_CENTRE - DISC_SIZE / 2
const SHADE = orbGeometry.shade
const HIGHLIGHT = orbGeometry.highlight

const layerClass = (slot: number, selectedSlot: number): string | undefined =>
  slot === selectedSlot ? `${styles.layer} ${styles.on}` : styles.layer

export const OrbSvg = ({ selectedSlot }: OrbSvgProps) => (
  <svg
    className={styles.orb}
    width={GLOW_SIZE}
    height={GLOW_SIZE}
    viewBox={`0 0 ${GLOW_SIZE} ${GLOW_SIZE}`}
    aria-hidden="true"
    focusable="false"
  >
    <defs>
      {ORB_LAYERS.map((layer, slot) => (
        <radialGradient
          key={slot}
          id={`orb-glow-${slot}`}
          gradientUnits="userSpaceOnUse"
          cx={GLOW_CENTRE}
          cy={GLOW_CENTRE}
          r={GLOW_CENTRE}
        >
          {glowStopsFor(layer).map((stop) => (
            <stop
              key={stop.offsetPercent}
              offset={`${stop.offsetPercent}%`}
              stopColor={layer.glow.rgb}
              stopOpacity={stop.opacity}
            />
          ))}
        </radialGradient>
      ))}
      <radialGradient
        id="orb-shade"
        gradientUnits="userSpaceOnUse"
        cx={DISC_ORIGIN + DISC_SIZE * SHADE.centreX}
        cy={DISC_ORIGIN + DISC_SIZE * SHADE.centreY}
        r={DISC_SIZE * SHADE.radius}
      >
        {SHADE.stops.map(([offsetPercent, opacity]) => (
          <stop
            key={offsetPercent}
            offset={`${offsetPercent}%`}
            stopColor={colors.orb.shadow}
            stopOpacity={opacity}
          />
        ))}
      </radialGradient>
      <radialGradient id="orb-highlight">
        <stop offset="0%" stopColor={colors.sheen} stopOpacity={HIGHLIGHT.peakOpacity} />
        <stop offset={`${HIGHLIGHT.fadeOffsetPercent}%`} stopColor={colors.sheen} stopOpacity={0} />
      </radialGradient>
      <clipPath id="orb-disc-clip">
        <circle cx={GLOW_CENTRE} cy={GLOW_CENTRE} r={DISC_SIZE / 2} />
      </clipPath>
    </defs>
    <g className={styles.glow}>
      {ORB_LAYERS.map((_, slot) => (
        <rect
          key={slot}
          className={layerClass(slot, selectedSlot)}
          width={GLOW_SIZE}
          height={GLOW_SIZE}
          fill={`url(#orb-glow-${slot})`}
        />
      ))}
    </g>
    <g className={styles.disc} clipPath="url(#orb-disc-clip)">
      {ORB_LAYERS.map((layer, slot) => (
        <rect
          key={slot}
          className={layerClass(slot, selectedSlot)}
          x={DISC_ORIGIN}
          y={DISC_ORIGIN}
          width={DISC_SIZE}
          height={DISC_SIZE}
          fill={layer.core}
        />
      ))}
      <rect x={DISC_ORIGIN} y={DISC_ORIGIN} width={DISC_SIZE} height={DISC_SIZE} fill="url(#orb-shade)" />
      <ellipse
        cx={DISC_ORIGIN + DISC_SIZE * (HIGHLIGHT.left + HIGHLIGHT.width / 2)}
        cy={DISC_ORIGIN + DISC_SIZE * (HIGHLIGHT.top + HIGHLIGHT.height / 2)}
        rx={(DISC_SIZE * HIGHLIGHT.width) / 2}
        ry={(DISC_SIZE * HIGHLIGHT.height) / 2}
        fill="url(#orb-highlight)"
      />
    </g>
  </svg>
)
