import styles from './styles.module.css'

type SkipLinkProps = {
  targetId: string
  label: string
}

export const SkipLink = ({ targetId, label }: SkipLinkProps) => (
  <a className={`${styles.skip} print-hidden`} href={`#${targetId}`}>
    {label}
  </a>
)
