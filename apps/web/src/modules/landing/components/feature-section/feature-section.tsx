import type { FeatureCopy } from '@/content'
import type { Locale } from '@/core/locale'
import { Plate } from '../plate'
import { ScreenPlate, type ScreenName } from '../screen-plate'
import { SectionHeading } from '../section-heading'
import { SplitRow } from '../split-row'
import styles from './styles.module.css'

type FeatureSectionProps = {
  locale: Locale
  copy: FeatureCopy & { brandLine?: string }
  screen: ScreenName
}

export const FeatureSection = ({ locale, copy, screen }: FeatureSectionProps) => (
  <article>
    <Plate shape="large">
      <SplitRow ratio="even">
        <div className={styles.text}>
          <SectionHeading voice={copy.brandLine} title={copy.title} description={copy.body} />
        </div>
        <div className={styles.screen}>
          <ScreenPlate locale={locale} name={screen} alt={copy.shotAlt} placement="flush" />
        </div>
      </SplitRow>
    </Plate>
  </article>
)
