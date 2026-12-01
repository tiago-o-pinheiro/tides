import type { ReactNode } from 'react'
import styles from './styles.module.css'

type SiteWrapProps = {
  children: ReactNode
  className?: string | undefined
}

export const SiteWrap = ({ children, className }: SiteWrapProps) => (
  <div className={className ? `${styles.wrap} ${className}` : styles.wrap}>{children}</div>
)
