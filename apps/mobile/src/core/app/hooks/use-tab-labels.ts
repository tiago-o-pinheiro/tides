import { useMemo } from 'react'
import type { TranslationKey } from '@tides/translations'
import { type TabKey } from '../../../common/components'
import { useTranslate } from '../../../modules/language'

const TAB_KEY: Record<TabKey, TranslationKey> = {
  today: 'nav.today',
  journey: 'nav.journey',
  notice: 'nav.notice',
}

export const useTabLabels = (): Record<TabKey, string> => {
  const t = useTranslate()
  return useMemo(
    () => ({ today: t(TAB_KEY.today), journey: t(TAB_KEY.journey), notice: t(TAB_KEY.notice) }),
    [t],
  )
}
