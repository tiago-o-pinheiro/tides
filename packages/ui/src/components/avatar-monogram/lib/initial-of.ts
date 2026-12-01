export const initialOf = (name: string | null | undefined): string => {
  const trimmed = (name ?? '').trim()
  if (trimmed.length === 0) return ''
  return (Array.from(trimmed)[0] ?? '').toUpperCase()
}
