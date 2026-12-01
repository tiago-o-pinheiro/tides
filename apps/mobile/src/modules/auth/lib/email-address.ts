const EMAIL_SHAPE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export const normalizeEmailInput = (value: string): string => value.trim().toLowerCase()

export const looksLikeEmailAddress = (value: string): boolean =>
  EMAIL_SHAPE.test(normalizeEmailInput(value))
