import {
  HTML_LANG_BY_LOCALE,
  LANGUAGE_CODES,
  LANGUAGE_NAMES,
  LOCALES,
  type Locale,
} from '@/core/locale'
import { TextLink } from '../text-link'
import styles from './styles.module.css'

type LanguageSwitchProps = {
  locale: Locale
  label: string
  documentPath?: string
}

export const LanguageSwitch = ({ locale, label, documentPath = '' }: LanguageSwitchProps) => (
  <nav aria-label={label}>
    <ul className={styles.codes}>
      {LOCALES.map((candidate) => (
        <li key={candidate} className={styles.item}>
          <TextLink
            className={styles.link}
            current={candidate === locale}
            href={`/${candidate}${documentPath}`}
            hrefLang={HTML_LANG_BY_LOCALE[candidate]}
            lang={HTML_LANG_BY_LOCALE[candidate]}
            aria-current={candidate === locale ? 'page' : undefined}
            aria-label={LANGUAGE_NAMES[candidate]}
          >
            {LANGUAGE_CODES[candidate]}
          </TextLink>
        </li>
      ))}
    </ul>
  </nav>
)
