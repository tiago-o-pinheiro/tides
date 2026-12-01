import { getLegalLinkLabels, type MarketingCopy } from '@/content'
import type { Locale } from '@/core/locale'
import { BrandText } from '../brand-text'
import { SiteWrap } from '../site-wrap'
import { TextLink } from '../text-link'
import { TidesMark } from '../tides-mark'
import styles from './styles.module.css'

type SiteFooterProps = {
  locale: Locale
  copy: MarketingCopy
}

export const SiteFooter = ({ locale, copy }: SiteFooterProps) => {
  const legalLinks = getLegalLinkLabels(locale)
  const { footer } = copy.site

  return (
    <footer className={`${styles.footer} print-hidden`}>
      <SiteWrap className={styles.inner}>
        <div className={styles.identity}>
          <TidesMark maskId="tides-crescent-footer" />
          <p className={styles.fact}>
            © {footer.year} <BrandText>{footer.brand}</BrandText>
          </p>
        </div>
        <nav aria-label={copy.a11y.legalNav}>
          <ul className={styles.legal}>
            <li className={styles.item}>
              <TextLink className={styles.link} href={`/${locale}/privacy`}>
                {legalLinks.privacy}
              </TextLink>
            </li>
            <li className={styles.item}>
              <TextLink className={styles.link} href={`/${locale}/terms`}>
                {legalLinks.terms}
              </TextLink>
            </li>
            <li className={styles.item}>
              <TextLink className={styles.link} href={`mailto:${footer.contact}`}>
                {footer.contact}
              </TextLink>
            </li>
          </ul>
        </nav>
      </SiteWrap>
    </footer>
  )
}
