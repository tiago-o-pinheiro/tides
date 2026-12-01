import { useMemo } from 'react'
import { getNatalChartFromBirthData, type NatalChart } from '@tides/astro'
import { type Models } from '@tides/models'
import { useLanguage, useTranslate } from '../../../language'
import { composeNatalContent, type NatalContent } from '../lib/compose-natal'
import { readNatalInputs } from '../lib/has-natal-inputs'

export type UseNatalContentResult =
  | { state: 'no-birth-data' }
  | { state: 'content'; chart: NatalChart; content: NatalContent }

export const useNatalContent = (
  user: Models.User | null,
): UseNatalContentResult => {
  const t = useTranslate()
  const { language } = useLanguage()

  return useMemo<UseNatalContentResult>(() => {
    if (!user) return { state: 'no-birth-data' }
    const inputs = readNatalInputs(user)
    if (!inputs) return { state: 'no-birth-data' }

    const chart = getNatalChartFromBirthData(user)
    if (chart === null) return { state: 'no-birth-data' }
    const content = composeNatalContent(
      { chart, birthDate: inputs.birthDate, language },
      t,
    )
    return { state: 'content', chart, content }
  }, [user, language, t])
}
