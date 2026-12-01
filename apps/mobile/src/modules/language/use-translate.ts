
import { useCallback } from 'react'
import {
  translate,
  type Translation,
  type TranslationKey,
} from '@tides/translations'
import { APP_NAME } from '../../core/constants/app.constants'
import { useLanguageContext } from './language-context'

export type TranslateFn = (
  id: TranslationKey,
  replace?: Translation['replace'],
) => string

export const useTranslate = (): TranslateFn => {
  const { language } = useLanguageContext()
  return useCallback(
    (id, replace) =>
      translate(
        { id, replace: { appName: APP_NAME, ...(replace ?? {}) } },
        language,
      ),
    [language],
  )
}
