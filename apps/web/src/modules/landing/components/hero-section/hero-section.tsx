import { BrandText } from '@/common/components/brand-text'
import { SiteWrap } from '@/common/components/site-wrap'
import type { MarketingCopy } from '@/content'
import type { Locale } from '@/core/locale'
import { OrbDemo } from '../orb-demo'
import { SplitRow } from '../split-row'
import { StoreBadges } from '../store-badges'
import styles from './styles.module.css'

type HeroSectionProps = {
  locale: Locale
  copy: MarketingCopy
}

export const HeroSection = ({ locale, copy }: HeroSectionProps) => (
  <section className={styles.hero}>
    <SiteWrap>
      <SplitRow ratio="lead">
        <div>
          <h1 className={`${styles.title} enters`}><BrandText>{copy.site.hero.title}</BrandText></h1>
          <p className={`${styles.sub} enters`}><BrandText>{copy.site.hero.sub}</BrandText></p>
          <div className={`${styles.badges} enters`}>
            <StoreBadges locale={locale} iosPending={copy.site.store.iosPending} />
          </div>
          <div className={`${styles.facts} enters`}>
            <p><BrandText>{copy.site.hero.assurance}</BrandText></p>
            <p><BrandText>{copy.site.hero.languages}</BrandText></p>
          </div>
        </div>
        <div className={styles.orb}>
          <OrbDemo copy={copy.site.hero.orb} />
        </div>
      </SplitRow>
    </SiteWrap>
  </section>
)
