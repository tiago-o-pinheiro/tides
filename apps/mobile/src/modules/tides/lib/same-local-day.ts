export const isSameLocalDay = (iso: string, now: Date): boolean => {
  const at = new Date(iso)
  if (Number.isNaN(at.getTime())) return false
  return (
    at.getFullYear() === now.getFullYear() &&
    at.getMonth() === now.getMonth() &&
    at.getDate() === now.getDate()
  )
}
