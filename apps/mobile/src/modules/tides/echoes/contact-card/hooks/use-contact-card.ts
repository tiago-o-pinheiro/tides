import { useLanguage, useTranslate } from '../../../../language'
import { buildContactIdentity, type ContactIdentity } from '../../lib/build-contact-identity'
import type { SkyContact } from '../../lib/select-sky-contact'
import { selectContactDate } from '../../lib/select-contact-date'
import { selectSkyLine } from '../../lib/select-sky-line'

export type UseContactCardResult = {
  identity: ContactIdentity | null
  body: string | null
  date: string | null
}

const EMPTY_RESULT: UseContactCardResult = { identity: null, body: null, date: null }

/**
 * Derivation for one contact only. Which contacts take a card, and in what
 * order, is `selectSkyPlate`'s.
 */
export const useContactCard = (contact: SkyContact): UseContactCardResult => {
  const t = useTranslate()
  const { language } = useLanguage()

  const body = selectSkyLine(contact, language, t)
  if (body === null) return EMPTY_RESULT

  return {
    identity: buildContactIdentity(contact, t),
    body,
    date: selectContactDate(contact, new Date(), t),
  }
}
