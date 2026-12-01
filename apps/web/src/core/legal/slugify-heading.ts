const COMBINING_MARKS = /[\u0300-\u036f]/g
const NON_SLUG_CHARACTERS = /[^a-z0-9]+/g

export const slugifyHeading = (text: string): string =>
  text
    .normalize('NFD')
    .replace(COMBINING_MARKS, '')
    .toLowerCase()
    .replace(NON_SLUG_CHARACTERS, '-')
    .replace(/^-+|-+$/g, '')

export const createSlugAllocator = () => {
  const usage = new Map<string, number>()

  return (text: string): string => {
    const base = slugifyHeading(text) || 'section'
    const seen = usage.get(base) ?? 0
    usage.set(base, seen + 1)
    return seen === 0 ? base : `${base}-${seen + 1}`
  }
}
