import { type Models } from '@tides/models'
import { apiClient } from '../../../../core/services/auth'
import { currentLocalWeek } from '../../lib/local-week'
import {
  findEssayState,
  nextEssayState,
  settleEssayState,
  type EssayAction,
} from './essay-state-transitions'
import { readEssayStates, writeEssayStates } from './essay-store'

export type EssayActionOutcome = 'saved' | 'failed'

const WITHOUT_JSON_BODY = { headers: { 'Content-Type': null } } as const
const WITHHOLD_FOR_WEEK = { ...WITHOUT_JSON_BODY, params: { withhold: 'week' } } as const

const send = (
  action: EssayAction,
  essayId: string,
  withholdForWeek: boolean,
): Promise<Models.EssayState> => {
  switch (action) {
    case 'keep':
      return apiClient.put<Models.EssayState>(`/essays/${essayId}/pin`, undefined, WITHOUT_JSON_BODY)
    case 'unkeep':
      return apiClient.delete<Models.EssayState>(
        `/essays/${essayId}/pin`,
        withholdForWeek ? WITHHOLD_FOR_WEEK : WITHOUT_JSON_BODY,
      )
    case 'decline':
      return apiClient.put<Models.EssayState>(
        `/essays/${essayId}/dismiss`,
        undefined,
        WITHOUT_JSON_BODY,
      )
    case 'restore':
      return apiClient.delete<Models.EssayState>(`/essays/${essayId}/dismiss`, WITHOUT_JSON_BODY)
  }
}

type Lane = {
  tail: Promise<unknown>
  waiting: number
  confirmed: Models.EssayState | null
}

const lanes = new Map<string, Lane>()

const laneFor = (userId: string, essayId: string): Lane => {
  const key = `${userId}:${essayId}`
  const existing = lanes.get(key)
  if (existing !== undefined) return existing
  const created: Lane = { tail: Promise.resolve(), waiting: 0, confirmed: null }
  lanes.set(key, created)
  return created
}

const releasesAnEarlierKeep = (
  previous: Models.EssayState | null,
  action: EssayAction,
  weekStart: Date,
): boolean =>
  action === 'unkeep' &&
  previous?.pinnedAt != null &&
  Date.parse(previous.pinnedAt) < weekStart.getTime()

type RunEssayActionArgs = {
  userId: string
  essayId: string
  action: EssayAction
  now?: Date
}

export const runEssayAction = ({
  userId,
  essayId,
  action,
  now = new Date(),
}: RunEssayActionArgs): Promise<EssayActionOutcome> => {
  const lane = laneFor(userId, essayId)
  const current = findEssayState(readEssayStates(userId), essayId)
  if (lane.waiting === 0) lane.confirmed = current

  const withholdForWeek = releasesAnEarlierKeep(current, action, currentLocalWeek(now).weekStart)
  writeEssayStates(
    userId,
    settleEssayState(
      readEssayStates(userId),
      essayId,
      nextEssayState(essayId, current, action, now.toISOString(), withholdForWeek),
    ),
  )

  lane.waiting += 1
  const settled = lane.tail.then(async (): Promise<EssayActionOutcome> => {
    try {
      lane.confirmed = await send(action, essayId, withholdForWeek)
      return 'saved'
    } catch {
      return 'failed'
    }
  })
  lane.tail = settled

  return settled.then((outcome) => {
    lane.waiting -= 1
    if (lane.waiting === 0) {
      writeEssayStates(userId, settleEssayState(readEssayStates(userId), essayId, lane.confirmed))
    }
    return outcome
  })
}
