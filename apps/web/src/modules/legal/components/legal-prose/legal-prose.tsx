import type { LegalDocument } from '@/core/legal'
import { HTML_LANG_BY_LOCALE } from '@/core/locale'
import styles from './styles.module.css'

type LegalProseProps = {
  legalDocument: LegalDocument
  englishOnlyNote: string
}

export const LegalProse = ({ legalDocument, englishOnlyNote }: LegalProseProps) => {
  const isRenderedInSourceLanguage = legalDocument.sourceLocale === legalDocument.requestedLocale

  return (
    <>
      <h1 className={styles.title}>{legalDocument.title}</h1>
      <div
        className={styles.colophon}
        dangerouslySetInnerHTML={{ __html: legalDocument.colophonHtml }}
      />
      {isRenderedInSourceLanguage ? null : (
        <p className={styles.englishOnly} lang={HTML_LANG_BY_LOCALE[legalDocument.requestedLocale]}>
          {englishOnlyNote}
        </p>
      )}
      <div
        className={`${styles.prose} legal-prose`}
        dangerouslySetInnerHTML={{ __html: legalDocument.html }}
      />
    </>
  )
}
