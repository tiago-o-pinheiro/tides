import type { ReactNode } from 'react'
import styles from './styles.module.css'

type SplitRowProps = {
  ratio: 'lead' | 'even' | 'aside'
  children: ReactNode
}

export const SplitRow = ({ ratio, children }: SplitRowProps) => (
  <div className={`${styles.split} ${styles[ratio]}`}>{children}</div>
)
