import styles from './styles.module.css'
import { BrandText } from '@/common/components/brand-text'

type SectionHeadingProps = {
  voice?: string | undefined
  title: string
  description: string
}

export const SectionHeading = ({ voice, title, description }: SectionHeadingProps) => (
  <div className={styles.head}>
    {voice === undefined ? null : (
      <p className={styles.voice}>
        <BrandText>{voice}</BrandText>
      </p>
    )}
    <h2 className={styles.title}>
      <BrandText>{title}</BrandText>
    </h2>
    <p className={styles.description}>
      <BrandText>{description}</BrandText>
    </p>
  </div>
)
