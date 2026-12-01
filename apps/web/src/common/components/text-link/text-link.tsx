import Link from 'next/link'
import type { ComponentProps } from 'react'
import styles from './styles.module.css'

type TextLinkProps = ComponentProps<typeof Link> & {
  current?: boolean
}

export const TextLink = ({ current = false, className, ...linkProps }: TextLinkProps) => (
  <Link
    {...linkProps}
    className={[styles.link, current ? styles.current : '', className ?? ''].filter(Boolean).join(' ')}
  />
)
