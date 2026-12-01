import { SiteFooter } from '@/common/components/site-footer'
import { SiteHeader } from '@/common/components/site-header'
import { SiteWrap } from '@/common/components/site-wrap'
import { SkipLink } from '@/common/components/skip-link'
import { getMarketingCopy } from '@/content'
import type { Locale } from '@/core/locale'
import { DownloadSection } from '../download-section'
import { FeatureSection } from '../feature-section'
import { HeroSection } from '../hero-section'
import { ListSection } from '../list-section'
import { NoticedSection } from '../noticed-section'
import styles from './styles.module.css'

type LandingPageProps = {
  locale: Locale
}

const TOP_ID = 'top'

export const LandingPage = ({ locale }: LandingPageProps) => {
  const copy = getMarketingCopy(locale)
  const { features } = copy.site

  return (
    <>
      <SkipLink targetId={TOP_ID} label={copy.a11y.skipToContent} />
      <SiteHeader locale={locale} copy={copy} />
      <main id={TOP_ID} className={styles.page} tabIndex={-1}>
        <HeroSection locale={locale} copy={copy} />
        <SiteWrap>
          <div id="how" className={styles.features}>
            <FeatureSection locale={locale} copy={features.write} screen="write" />
            <FeatureSection locale={locale} copy={features.read} screen="reply" />
            <NoticedSection copy={copy.site.noticed} />
            <FeatureSection locale={locale} copy={features.remember} screen="journal" />
            <FeatureSection locale={locale} copy={features.echoes} screen="echoes" />
          </div>
        </SiteWrap>
        <ListSection id="privacy" copy={copy.site.privacy} />
        <DownloadSection locale={locale} copy={copy} />
      </main>
      <SiteFooter locale={locale} copy={copy} />
    </>
  )
}
