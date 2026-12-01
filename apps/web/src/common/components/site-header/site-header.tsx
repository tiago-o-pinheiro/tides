import Link from 'next/link'
import type { MarketingCopy } from '@/content'
import type { Locale } from '@/core/locale'
import { ButtonLink } from '../button-link'
import { LanguageSwitch } from '../language-switch'
import { SiteSectionNav } from '../site-section-nav'
import { SiteWrap } from '../site-wrap'
import { TidesMark } from '../tides-mark'
import styles from './styles.module.css'

type SiteHeaderProps = {
  locale: Locale
  copy: MarketingCopy
  documentPath?: string
}

export const SiteHeader = ({ locale, copy, documentPath }: SiteHeaderProps) => {
  const isLanding = documentPath === undefined
  const homeHref = isLanding ? '#top' : `/${locale}`
  const downloadHref = isLanding ? '#download' : `/${locale}#download`

  return (
    <header className={`${styles.header} print-hidden`}>
      <SiteWrap className={styles.inner}>
        <Link className={styles.home} href={homeHref} aria-label={copy.a11y.home}>
          <TidesMark maskId="tides-crescent-header" collapsible />
        </Link>
        {isLanding ? <SiteSectionNav label={copy.a11y.siteNav} copy={copy.site.nav} /> : null}
        <div className={styles.languages}>
          <LanguageSwitch
            locale={locale}
            label={copy.a11y.langNav}
            {...(documentPath === undefined ? {} : { documentPath })}
          />
        </div>
        <ButtonLink href={downloadHref} label={copy.site.nav.getApp} />
      </SiteWrap>
    </header>
  )
}
