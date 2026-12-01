import type { NoticedCopy } from '@/content'
import { Plate } from '../plate'
import { FactIcon } from './fact-icon'
import { ExampleImpression } from './example-impression'
import styles from './styles.module.css'
import { BrandText } from '@/common/components/brand-text'

type NoticedSectionProps = {
  copy: NoticedCopy
}

const FACT_ICONS = ['switch', 'statistics', 'erase'] as const

export const NoticedSection = ({ copy }: NoticedSectionProps) => (
  <article aria-labelledby="noticed-title">
    <Plate shape="large">
      <div className={styles.body}>
        <h2 id="noticed-title" className={styles.title}>
          <BrandText>{copy.title}</BrandText>
        </h2>
        <p className={styles.description}><BrandText>{copy.body}</BrandText></p>
        <ExampleImpression copy={copy.example} />
        <ul className={styles.facts}>
          {copy.facts.map((fact, index) => (
            <li key={fact} className={styles.fact}>
              <span className={styles.factIcon}>
                <FactIcon kind={FACT_ICONS[index] ?? 'switch'} />
              </span>
              <BrandText>{fact}</BrandText>
            </li>
          ))}
        </ul>
      </div>
    </Plate>
  </article>
)
