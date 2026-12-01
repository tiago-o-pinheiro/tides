import type { SiteCopy } from '@/content'
import { TextLink } from '../text-link'
import styles from './styles.module.css'

type SiteSectionNavProps = {
  label: string
  copy: SiteCopy['nav']
}

export const SiteSectionNav = ({ label, copy }: SiteSectionNavProps) => (
  <nav className={styles.nav} aria-label={label}>
    <TextLink className={styles.link} href="#how">
      {copy.how}
    </TextLink>
    <TextLink className={styles.link} href="#privacy">
      {copy.privacy}
    </TextLink>
  </nav>
)
