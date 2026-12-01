import { noteCapSignalThreshold } from './note-cap-threshold'

export type PageRoom = 'nearing' | 'full' | 'over' | null

export const pageRoomOf = (count: number, limit: number): PageRoom => {
  if (count > limit) return 'over'
  if (count === limit) return 'full'
  if (count >= noteCapSignalThreshold(limit)) return 'nearing'
  return null
}
