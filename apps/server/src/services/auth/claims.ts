// Providers send `email_verified` as a boolean on some flows and as the string
// "true"/"false" on others. An absent or unrecognised claim is unverified —
// never coerce it into a pass.
export const asBoolean = (value: unknown): boolean => value === true || value === 'true'
