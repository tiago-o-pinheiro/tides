import type { Locale } from '@/core/locale'
import { PlayBadge } from '../play-badge'
import styles from './styles.module.css'

type StoreBadgesProps = {
  locale: Locale
  lazy?: boolean
  iosPending: string
}

export const StoreBadges = ({ locale, lazy = false, iosPending }: StoreBadgesProps) => (
  <div className={styles.row}>
    <PlayBadge locale={locale} lazy={lazy} />
    <p className={styles.pending}>{iosPending}</p>
  </div>
)
