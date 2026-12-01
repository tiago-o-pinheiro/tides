import type { ReactNode } from 'react'
import styles from './styles.module.css'

type PlateProps = {
  shape: 'list' | 'large'
  children: ReactNode
}

export const Plate = ({ shape, children }: PlateProps) => (
  <div className={`${styles.card} ${styles[shape]}`}>{children}</div>
)
