import type { NoticedCopy } from '@/content'
import styles from './styles.module.css'

type ExampleImpressionProps = {
  copy: NoticedCopy['example']
}

export const ExampleImpression = ({ copy }: ExampleImpressionProps) => (
  <div className={styles.impression} role="group" aria-label={copy.label}>
    <p className={styles.label}>{copy.label}</p>
    <p className={styles.statement}>{copy.impression}</p>
    <p className={styles.evidence}>{copy.evidence}</p>
    <ul className={styles.answers} aria-hidden="true">
      <li className={styles.chip}>{copy.confirm}</li>
      <li className={styles.chip}>{copy.reject}</li>
    </ul>
  </div>
)
