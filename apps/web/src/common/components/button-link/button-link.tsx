import styles from './styles.module.css'

type ButtonLinkProps = {
  href: string
  label: string
}

export const ButtonLink = ({ href, label }: ButtonLinkProps) => (
  <a className={styles.button} href={href}>
    {label}
  </a>
)
