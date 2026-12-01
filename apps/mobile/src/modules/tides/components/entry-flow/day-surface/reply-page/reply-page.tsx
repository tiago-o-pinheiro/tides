import { type Models } from '@tides/models'
import { useDayExtras } from '../../../day-page/hooks/use-day-extras'
import { useDayReading } from '../../../day-page/hooks/use-day-reading'
import { ReplyFace } from '../../reply-face'
import { type ReplyDraft } from '../../reply-face/hooks/use-reply-send'

type ReplyPageProps = {
  entry: Models.MoodEntry
  draft: ReplyDraft
  onChangeText: (text: string) => void
  onSend: () => void
  onCancel: () => void
}

export const ReplyPage = ({ entry, ...props }: ReplyPageProps) => {
  const { reading } = useDayReading({ entry, safetyConcern: false })
  const { extras } = useDayExtras({ entryId: entry.id, readingArrived: reading.kind === 'reading' })
  const answer = extras?.replies.find((reply) => reply.turn === 1)?.answer ?? null
  return (
    <ReplyFace
      {...props}
      reading={reading.kind === 'reading' ? reading.reading : null}
      answer={answer}
      canReply={extras?.canReply === true}
    />
  )
}
