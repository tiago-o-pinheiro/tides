import { useLanguage, useTranslate } from '../../../../language'
import { labelWordOf } from '../../../lib/label-word'
import { EYEBROW_KEY } from '../lib/label-page-heading'
import { type useLabelPage } from './use-label-page'

type LoadedLabel = NonNullable<ReturnType<typeof useLabelPage>['label']>

export const useLabelHeading = (label: LoadedLabel | null) => {
  const t = useTranslate()
  const { language } = useLanguage()
  if (label === null) return null
  const eyebrowKey = EYEBROW_KEY[label.kind]
  const eyebrow = eyebrowKey === undefined ? null : t(eyebrowKey)
  const word = labelWordOf(label, t, language)
  return {
    eyebrow: word === null ? undefined : (eyebrow ?? undefined),
    title: word ?? eyebrow ?? '',
    sub: t('theme.page.sub'),
  } as const
}
