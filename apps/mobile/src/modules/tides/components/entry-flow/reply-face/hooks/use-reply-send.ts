import { useRef, useState } from 'react'
import { isHttpError } from '@tides/http-client'
import { Models } from '@tides/models'
import { getQueryData, setQueryData } from '@tides/react-kit'
import { useHaze } from '../../../../../../common/components/haze-host'
import { apiClient } from '../../../../../../core/services/auth'
import { nextOutboxId } from '../../../../../../core/services/outbox'
import { useTranslate } from '../../../../../language'
import { dayExtrasKey } from '../../../day-page/lib/day-extras-cache'
import {
  beginReplyRequest,
  endReplyRequest,
  fetchDayExtras,
  isReplyRequestPending,
} from '../../../day-page/lib/day-extras-request'
import {
  clearReplyDraft,
  keepReplyDraft,
  readReplyDraft,
  type ReplyAttempt,
  type ReplyDraft,
} from '../../lib/reply-draft-store'
import { isNetworkFailure } from '../../lib/save-failure'

export type { ReplyDraft } from '../../lib/reply-draft-store'
type ReplySendArgs = {
  onSent: () => void
  onFailure: (entryId: string, turn: 1 | 2) => void
}

export const useReplySend = ({ onSent, onFailure }: ReplySendArgs) => {
  const t = useTranslate()
  const haze = useHaze()
  const [draft, setDraft] = useState<ReplyDraft | null>(null)
  const attempt = useRef<ReplyAttempt | null>(null)
  const busy = useRef(false)

  const begin = (entryId: string, turn: 1 | 2) => {
    if (busy.current) return false
    const recovery = readReplyDraft(entryId)
    const matching = recovery?.draft.turn === turn ? recovery : null
    setDraft(matching?.draft ?? { entryId, turn, text: '', offline: false })
    attempt.current = matching?.attempt ?? null
    return true
  }

  const setText = (text: string) => {
    if (busy.current || draft === null) return
    const next = { ...draft, text: text.slice(0, Models.REPLY_TEXT_MAX_LENGTH) }
    if (attempt.current && readReplyDraft(draft.entryId)) keepReplyDraft(next, attempt.current)
    setDraft(next)
  }

  const cancel = () => {
    if (draft) clearReplyDraft(draft.entryId)
    attempt.current = null
    setDraft(null)
  }

  const send = async () => {
    if (busy.current || draft === null || draft.text.trim().length === 0) return
    if (isReplyRequestPending(draft.entryId) || getQueryData<Models.DayExtras>(dayExtrasKey(draft.entryId))?.canReply === false) return
    busy.current = true
    setDraft({ ...draft, checking: true })
    const { entryId, turn, text } = draft
    const key = dayExtrasKey(entryId)
    if (
      attempt.current?.entryId !== entryId ||
      attempt.current.turn !== turn ||
      attempt.current.text !== text
    ) {
      attempt.current = { entryId, turn, text, clientTurnId: nextOutboxId('reply') }
    }
    const sending = attempt.current
    const { clientTurnId } = sending
    keepReplyDraft({ entryId, turn, text, offline: false }, sending)
    let optimistic = false
    let canReply = false
    try {
      const live = await fetchDayExtras(entryId)
      if (attempt.current !== sending || readReplyDraft(entryId)?.attempt !== sending) return
      const before = getQueryData<Models.DayExtras>(key) ?? live
      canReply = before.canReply
      beginReplyRequest(entryId)
      setQueryData<Models.DayExtras>(key, {
        ...before,
        canReply: false,
        replies: [...before.replies, {
          id: clientTurnId,
          turn,
          text,
          answer: null,
          answerSource: null,
          support: false,
          createdAt: new Date().toISOString(),
        }],
      })
      optimistic = true
      setDraft({ entryId, turn, text, offline: false })
      onSent()
      const extras = await apiClient.post<Models.DayExtras, Models.PostReplyInput>(
        `/mood-entries/${encodeURIComponent(entryId)}/replies`,
        { text, clientTurnId },
      )
      setQueryData(key, extras)
      clearReplyDraft(entryId)
      attempt.current = null
      setDraft(null)
    } catch (error) {
      if (attempt.current !== sending) return
      const closed = isHttpError(error) && error.status === 409 && error.code === 'REPLY_CLOSED'
      const current = getQueryData<Models.DayExtras>(key)
      if (current && (optimistic || closed)) {
        setQueryData(key, {
          ...current,
          canReply: closed ? false : canReply,
          replies: current.replies.filter((reply) => reply.id !== clientTurnId),
        })
      }
      endReplyRequest(entryId)
      if (readReplyDraft(entryId)?.attempt !== sending) return
      const offline = !closed && isNetworkFailure(error)
      const recovered = { entryId, turn, text, offline }
      keepReplyDraft(recovered, sending)
      setDraft(recovered)
      if (optimistic) onFailure(entryId, turn)
      if (!offline) {
        haze.show({
          message: t('reply.compose.failed.haze'),
          tone: 'unmet',
          dedupeKey: 'reply.compose.failed',
        })
      }
      if (closed) {
        try {
          setQueryData(key, await fetchDayExtras(entryId))
        } catch {}
      }
    } finally {
      endReplyRequest(entryId)
      busy.current = false
    }
  }

  return { draft, begin, setText, actions: { send, cancel } } as const
}
