import { tokenStore } from './token-store'

export const signOut = (): void => {
  window.google?.accounts.id.disableAutoSelect()
  tokenStore.clear()
}
