import { useEffect, useRef } from 'react'
import { Models } from '@tides/models'
import { useAuth } from '../../../../../core/services/auth'
import {
  beginAnchorSession,
  clearAnchorSession,
} from '../../../lib/anchor-session'
import type { SavedPlace } from '../../../lib/place-label'

type UseAnchorPrewarmArgs = {
  open: boolean
  existing: Models.MoodEntry | null
}

/**
 * One read per open: a profile that moves mid-flow (the composer's own question saves the
 * live city) must not restart the read and blank the place line it just named.
 */
export const useAnchorPrewarm = ({ open, existing }: UseAnchorPrewarmArgs): void => {
  const { user } = useAuth()
  const latestSavedPlace = useRef<SavedPlace>({ label: null, latitude: null, longitude: null })
  latestSavedPlace.current = {
    label: user?.locationLabel ?? null,
    latitude: user?.locationLat ?? null,
    longitude: user?.locationLng ?? null,
  }

  useEffect(() => {
    if (!open || existing) return
    beginAnchorSession(latestSavedPlace.current)
    return clearAnchorSession
  }, [open, existing])
}
