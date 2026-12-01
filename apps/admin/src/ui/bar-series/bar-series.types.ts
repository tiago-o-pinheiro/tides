export interface BarPoint {
  key: string
  label: string
  value: number | null
  hidden?: boolean
  muted?: boolean
  average?: number | null
}
