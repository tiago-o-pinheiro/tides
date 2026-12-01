// The password typed on Create, carried to Confirm for the lifetime of the
// email-auth stack and no longer. It is held in this module and nowhere else:
// no SecureStore, no AsyncStorage, no navigation param. Its absence is a
// supported state — Confirm grows a password field when the hold is empty.
let held: string | null = null

export const setCandidatePassword = (password: string): void => {
  held = password
}

export const readCandidatePassword = (): string | null => held

export const clearCandidatePassword = (): void => {
  held = null
}
