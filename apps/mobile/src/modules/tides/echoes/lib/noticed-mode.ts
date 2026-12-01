import { type Models } from '@tides/models'

export type NoticedMode = 'hidden' | 'offer' | 'on'

type NoticedModeFacts = {
  view: Models.AwarenessView | null
  consent: Models.AwarenessConsentStanding | undefined
  offerable: boolean | undefined
  entryCount: number | undefined
  dismissed: boolean
  supportActive: boolean
}

export const noticedModeOf = ({
  view,
  consent,
  offerable,
  entryCount,
  dismissed,
  supportActive,
}: NoticedModeFacts): NoticedMode => {
  if (view === null || supportActive || (entryCount ?? 0) === 0) return 'hidden'
  const standing = consent ?? 'never-chosen'
  if (standing === 'granted') return 'on'
  if (standing === 'never-chosen' && offerable === true && !dismissed) return 'offer'
  return 'hidden'
}
