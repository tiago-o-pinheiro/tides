import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import * as Location from 'expo-location'
import { patchMeOptimistic } from '../../../../../core/services/outbox'
import {
  readAnchorSession,
  refreshAnchorSession,
  subscribeAnchorSession,
} from '../../../lib/anchor-session'
import { type ResolvedPlace } from '../../../lib/resolve-today-place'

type EntryFlowPlace = {
  place: ResolvedPlace | null
  canAsk: boolean
  ask: () => void
  pending: boolean
}

const isAwaitingPermission = (state: ReturnType<typeof readAnchorSession>): boolean =>
  state.settled &&
  state.read?.status === 'unavailable' &&
  state.read.reason === 'permission-not-granted'

export const useEntryFlowPlace = (open: boolean): EntryFlowPlace => {
  const state = useSyncExternalStore(subscribeAnchorSession, readAnchorSession)
  const [canAskAgain, setCanAskAgain] = useState(false)
  const [permissionStatus, setPermissionStatus] = useState<Location.PermissionStatus | null>(null)
  const [asked, setAsked] = useState(false)
  const [requesting, setRequesting] = useState(false)
  const askedResultSaved = useRef(false)

  useEffect(() => {
    if (!open) {
      setAsked(false)
      setRequesting(false)
      setCanAskAgain(false)
      setPermissionStatus(null)
      askedResultSaved.current = false
    }
  }, [open])

  const awaitingPermission = isAwaitingPermission(state)

  useEffect(() => {
    if (!awaitingPermission) return
    let current = true
    Location.getForegroundPermissionsAsync()
      .then(({ status, canAskAgain: mayAsk }) => {
        if (!current) return
        setCanAskAgain(mayAsk)
        setPermissionStatus(status)
      })
      .catch(() => {})
    return () => {
      current = false
    }
  }, [awaitingPermission])

  useEffect(() => {
    if (!asked || askedResultSaved.current) return
    const read = state.read
    const place = state.place
    if (read?.status !== 'live' || place?.source !== 'live') return
    askedResultSaved.current = true
    void patchMeOptimistic({
      locationLabel: place.label,
      locationLat: read.latitude,
      locationLng: read.longitude,
    })
  }, [asked, state.read, state.place])

  const ask = useCallback(() => {
    setAsked(true)
    setRequesting(true)
    Location.requestForegroundPermissionsAsync()
      .then(({ status }) => {
        if (status === 'granted') refreshAnchorSession()
      })
      .catch(() => {})
      .finally(() => setRequesting(false))
  }, [])

  const mayAskForPlace =
    state.place?.source === 'saved'
      ? canAskAgain
      : state.place === null && permissionStatus === 'undetermined'
  const canAsk = awaitingPermission && state.labelSettled && !asked && mayAskForPlace

  return {
    place: canAsk || state.place?.source === 'live' ? state.place : null,
    canAsk,
    ask,
    pending: !state.labelSettled || requesting,
  }
}
