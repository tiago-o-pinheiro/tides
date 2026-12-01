import type { TranslationKey } from '@tides/translations'
import { ChapterRubric } from '../../components/chapter-rubric'
import { useTranslate } from '../../../language'

export type EcoRubricProps = {
  labelKey: TranslationKey
}

export const EcoRubric = ({ labelKey }: EcoRubricProps) => {
  const t = useTranslate()

  return (
    <ChapterRubric first markTone="cream" tone="tertiary">
      {t(labelKey)}
    </ChapterRubric>
  )
}
