import { CrescentGlyph } from '@/common/components/crescent-glyph'
import { APP_NAME } from '@/core/constants'
import styles from './styles.module.css'

type TidesMarkProps = {
  maskId: string
  collapsible?: boolean
}

export const TidesMark = ({ maskId, collapsible = false }: TidesMarkProps) => (
  <span className={collapsible ? `${styles.mark} ${styles.collapsible}` : styles.mark}>
    <span className={styles.glyph}>
      <CrescentGlyph maskId={maskId} />
    </span>
    <span className={styles.wordmark} translate="no">{APP_NAME}</span>
  </span>
)
