import { SiteFooter } from '@/common/components/site-footer'
import { SiteHeader } from '@/common/components/site-header'
import { SkipLink } from '@/common/components/skip-link'
import { getMarketingCopy } from '@/content'
import { readLegalDocument, type LegalDocumentSlug } from '@/core/legal'
import { HTML_LANG_BY_LOCALE, type Locale } from '@/core/locale'
import { LegalProse } from '../legal-prose'
import styles from './styles.module.css'

type LegalPageProps = {
  slug: LegalDocumentSlug
  locale: Locale
}

const DOCUMENT_ID = 'document'

export const LegalPage = async ({ slug, locale }: LegalPageProps) => {
  const copy = getMarketingCopy(locale)
  const legalDocument = await readLegalDocument(slug, locale)

  return (
    <div className={`${styles.page} printable`}>
      <SkipLink targetId={DOCUMENT_ID} label={copy.legal.skip} />
      <SiteHeader locale={locale} copy={copy} documentPath={`/${slug}`} />
      <div className={styles.column}>
        <main
          id={DOCUMENT_ID}
          className={styles.document}
          lang={HTML_LANG_BY_LOCALE[legalDocument.sourceLocale]}
          tabIndex={-1}
        >
          <LegalProse legalDocument={legalDocument} englishOnlyNote={copy.legal.englishOnly} />
        </main>
      </div>
      <SiteFooter locale={locale} copy={copy} />
    </div>
  )
}
