import { useSyncExternalStore } from 'react'
import { Models } from '@tides/models'

export type AuthStatus = 'loading' | 'authed' | 'authed-pending' | 'guest'

export interface AuthState {
  status: AuthStatus
  user: Models.User | null
  lastAuthError: string | null
  // True only once a server-fresh `/me` (or sign-in session) has landed this
  // session. A cache-rendered `authed` state starts false so a stale cached
  // `paywallEnabled: true` can't light up Tides+ surfaces before the server
  // has had a chance to say otherwise.
  profileFresh: boolean
}

type Listener = () => void

let state: AuthState = {
  status: 'loading',
  user: null,
  lastAuthError: null,
  profileFresh: false,
}

const listeners = new Set<Listener>()
let sessionController = new AbortController()

const notify = (): void => {
  for (const listener of listeners) listener()
}

const isSameState = (a: AuthState, b: AuthState): boolean =>
  a.status === b.status &&
  a.user === b.user &&
  a.lastAuthError === b.lastAuthError &&
  a.profileFresh === b.profileFresh

const set = (next: AuthState, startSession = false): void => {
  const sessionChanged =
    state.user?.id !== next.user?.id || (startSession && sessionController.signal.aborted)
  if (sessionChanged) {
    sessionController.abort()
    sessionController = new AbortController()
  }
  if (isSameState(state, next) && !sessionChanged) return
  state = next
  notify()
}

export const authStore = {
  getState: (): AuthState => state,

  getSessionSignal: (): AbortSignal => sessionController.signal,

  invalidateSession: (): void => {
    sessionController.abort()
  },

  subscribe: (listener: Listener): (() => void) => {
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
    }
  },

  setLoading: (): void => {
    set({ status: 'loading', user: null, lastAuthError: null, profileFresh: false })
  },

  setAuthed: (user: Models.User): void => {
    set({ status: 'authed', user, lastAuthError: null, profileFresh: state.profileFresh }, true)
  },

  setAuthedPending: (): void => {
    set({ status: 'authed-pending', user: null, lastAuthError: null, profileFresh: false })
  },

  setGuest: (lastAuthError: string | null = null): void => {
    set({ status: 'guest', user: null, lastAuthError, profileFresh: false })
  },

  // Marks that the current `user` reflects a server-fresh read this session
  // (a successful `/me`, or a just-established sign-in session) rather than
  // the SecureStore cache. Gates Tides+ visibility until it flips true.
  setProfileFresh: (profileFresh: boolean): void => {
    set({ ...state, profileFresh })
  },

  consumeLastAuthError: (): string | null => {
    const error = state.lastAuthError
    if (error !== null) {
      set({ ...state, lastAuthError: null })
    }
    return error
  },
}

export const useAuth = (): AuthState =>
  useSyncExternalStore(authStore.subscribe, authStore.getState)
