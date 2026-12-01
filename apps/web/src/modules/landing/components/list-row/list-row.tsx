import type { ListRowCopy } from '@/content'
import styles from './styles.module.css'
import { BrandText } from '@/common/components/brand-text'

type ListRowProps = ListRowCopy

export const ListRow = ({ title, body }: ListRowProps) => (
  <div className={styles.row}>
    <h3 className={styles.title}><BrandText>{title}</BrandText></h3>
    <p className={styles.body}><BrandText>{body}</BrandText></p>
  </div>
)
