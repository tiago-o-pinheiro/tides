import { useEffect } from 'react'
import { type Models } from '@tides/models'
import { resolveAvatarTarget } from '../resolve-avatar-target'

type UseYouAvailabilityGuardArgs = {
  youOpen: boolean
  questionsOpen: boolean
  user: Models.User | null
  astrologyEnabled: boolean
  hasCheckIns: boolean
  onDismiss: () => void
}

// The guard follows `resolveAvatarTarget`, so a user who switches astrology off
// from inside the questions flow would otherwise have the whole stack pulled out
// from under them. It waits, and fires on close if the condition still holds
// (.claude/design/phase-7-questionnaire-spec.md §3, §18.24).
export const useYouAvailabilityGuard = ({
  youOpen,
  questionsOpen,
  user,
  astrologyEnabled,
  hasCheckIns,
  onDismiss,
}: UseYouAvailabilityGuardArgs): void => {
  useEffect(() => {
    if (!youOpen || questionsOpen) return
    if (resolveAvatarTarget(user, astrologyEnabled, hasCheckIns) === 'you') return
    onDismiss()
  }, [youOpen, questionsOpen, user, astrologyEnabled, hasCheckIns, onDismiss])
}
