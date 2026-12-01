export type ReplyDraft = {
  entryId: string
  turn: 1 | 2
  text: string
  offline: boolean
  checking?: boolean
}

export type ReplyAttempt = {
  entryId: string
  turn: 1 | 2
  text: string
  clientTurnId: string
}

type Recovery = { draft: ReplyDraft; attempt: ReplyAttempt }
const drafts = new Map<string, Recovery>()

export const readReplyDraft = (entryId: string): Recovery | undefined => drafts.get(entryId)

export const keepReplyDraft = (draft: ReplyDraft, attempt: ReplyAttempt): void => {
  drafts.set(draft.entryId, { draft, attempt })
}

export const clearReplyDraft = (entryId: string): void => {
  drafts.delete(entryId)
}
