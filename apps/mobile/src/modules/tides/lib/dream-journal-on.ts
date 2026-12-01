import { type Models } from '@tides/models'

export const dreamJournalOn = (
  user: Pick<Models.User, 'dreamJournalEnabled'> | null,
  platformCarriesDreams: boolean,
): boolean => platformCarriesDreams && user?.dreamJournalEnabled === true
