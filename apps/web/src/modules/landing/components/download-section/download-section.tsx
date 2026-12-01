import { SiteWrap } from '@/common/components/site-wrap'
import type { MarketingCopy } from '@/content'
import type { Locale } from '@/core/locale'
import { Plate } from '../plate'
import { SectionHeading } from '../section-heading'
import { SiteSection } from '../site-section'
import { StoreBadges } from '../store-badges'
import styles from './styles.module.css'

type DownloadSectionProps = {
  locale: Locale
  copy: MarketingCopy
}

export const DownloadSection = ({ locale, copy }: DownloadSectionProps) => (
  <SiteSection id="download" spacing="section" className={styles.section}>
    <SiteWrap>
      <Plate shape="large">
        <div className={styles.inner}>
          <SectionHeading title={copy.site.download.title} description={copy.site.download.sub} />
          <StoreBadges
            locale={locale}
            lazy
            iosPending={copy.site.store.iosPending}
          />
        </div>
      </Plate>
    </SiteWrap>
  </SiteSection>
)
