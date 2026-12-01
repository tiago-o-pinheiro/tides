import { Models } from '@tides/models'

export const GetAwarenessViewDto = {
  tags: ['Awareness'],
  description:
    "Return what Tides has noticed for the authenticated user: the impressions that have earned a place, the ones set aside, and today's single Echoes pick. localDay is the client's local date (YYYY-MM-DD) and must be within a day of the server's UTC date. The first read of a local day stores that day's pick.",
  querystring: Models.AwarenessViewQuery,
  response: { 200: Models.AwarenessView },
} as const

export const PostAwarenessClaimDto = {
  tags: ['Awareness'],
  description:
    'Record the user answer to one impression: confirm, reject, or undo the last answer. Repeating the current answer changes nothing. Returns the fresh view so the client updates in one round trip.',
  querystring: Models.AwarenessViewQuery,
  body: Models.AwarenessClaimInput,
  response: { 200: Models.AwarenessView },
} as const

export const PostAwarenessConsentDto = {
  tags: ['Awareness'],
  description:
    "Record the user's explicit consent decision for the awareness reading: grant it with the label of the intro text they were shown, withdraw it (which erases at once), or mark the intro as shown. Granting for an account that is under 16 is refused. Repeating the standing decision changes nothing. Returns the view with the standing and whether the reading may be offered.",
  body: Models.AwarenessConsentInput,
  response: { 200: Models.AwarenessView },
} as const

export const DeleteAwarenessDto = {
  tags: ['Awareness'],
  description:
    "Erase everything Tides has noticed for the authenticated user: impressions, their answers, the show history and the Echoes bookkeeping. It works whether the reading is on or off, and it leaves the consent record as it was. Returns the empty view; entries are untouched.",
  response: { 200: Models.AwarenessView },
} as const
