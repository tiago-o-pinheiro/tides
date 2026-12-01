import type { CSSProperties } from 'react'
import { PLAY_STORE_URL } from '@/core/constants'
import type { Locale } from '@/core/locale'
import { PLAY_BADGE_BY_LOCALE, canvasScaleFor } from './play-badge.assets'
import styles from './styles.module.css'

type PlayBadgeProps = {
  locale: Locale
  lazy?: boolean
}

export const PlayBadge = ({ locale, lazy = false }: PlayBadgeProps) => {
  const asset = PLAY_BADGE_BY_LOCALE[locale]
  const canvasScale = { '--badge-canvas-scale': canvasScaleFor(asset) } as CSSProperties

  return (
    <div className={styles.slot}>
      <a className={styles.store} href={PLAY_STORE_URL} rel="noopener">
        <img
          className={styles.badge}
          style={canvasScale}
          src={asset.source}
          alt={asset.alt}
          width={asset.canvasWidth}
          height={asset.canvasHeight}
          loading={lazy ? 'lazy' : 'eager'}
        />
      </a>
    </div>
  )
}
