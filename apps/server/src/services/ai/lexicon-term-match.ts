const escapeRegExp = (value: string): string =>
  value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

const BOUNDARY_BEFORE = '(?<![\\p{L}\\p{N}])'
const BOUNDARY_AFTER = '(?![\\p{L}\\p{N}])'

export const buildBoundedRegExp = (source: string, flags = 'giu'): RegExp =>
  new RegExp(`${BOUNDARY_BEFORE}(?:${source})${BOUNDARY_AFTER}`, flags)

export const buildTermRegExp = (term: string, flags = 'giu'): RegExp =>
  buildBoundedRegExp(escapeRegExp(term), flags)

export const containsTerm = (haystack: string, term: string): boolean =>
  buildTermRegExp(term, 'iu').test(haystack)

export const firstPresentTerm = (
  haystack: string,
  terms: readonly string[],
): string | null => terms.find((term) => containsTerm(haystack, term)) ?? null
