import type { Models } from '@tides/models'

export type ExplorationOptions = {
  language: NonNullable<Models.AdminExplorationQuery['language']>
  basis: NonNullable<Models.AdminExplorationQuery['basis']>
  start: Date
  end: Date
  previousStart: Date
}

export type ExplorationAggregate = {
  kind: 'total' | 'mood' | 'sign' | 'cross' | 'day' | 'day-mood'
  period: 'current' | 'previous'
  date: string | null
  sign: Models.AdminExplorationSignKey | null
  mood: number | null
  observations: number
  users: number
}

export type ExplorationProductAggregate = {
  period: 'current' | 'previous'
  firstTimeWriters: number
  returningWriters: number
  signedUp: number
  onboarded: number
  firstCheckIn: number
  medianHoursToFirstCheckIn: number | null
}

export type ExplorationSignMember = { id: string; sign: string }
