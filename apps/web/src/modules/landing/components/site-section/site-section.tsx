import type { ReactNode } from 'react'
import styles from './styles.module.css'

type SiteSectionProps = {
  id: string
  spacing: 'section' | 'flush'
  children: ReactNode
  className?: string | undefined
}

export const SiteSection = ({ id, spacing, children, className }: SiteSectionProps) => (
  <section
    id={id}
    className={[styles.section, spacing === 'section' ? styles.spaced : '', className ?? '']
      .filter(Boolean)
      .join(' ')}
  >
    {children}
  </section>
)
