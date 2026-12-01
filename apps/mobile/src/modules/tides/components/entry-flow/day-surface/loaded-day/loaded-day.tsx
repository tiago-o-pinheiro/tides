import { type ComponentProps } from 'react'
import { type Models } from '@tides/models'
import { DayPage } from '../../../day-page'
import { NightSlot } from '../../../day-page/night-slot'
import { type useDaySurfaceStack } from '../../hooks/use-day-surface-stack'
import { type useReplySend } from '../../reply-face/hooks/use-reply-send'
import { ReplyPage } from '../reply-page'

export type DayPagePassThrough = Omit<ComponentProps<typeof DayPage>, 'backLabel' | 'entry'> & {
  entry?: Models.MoodEntry
}

export type LoadedDayProps = {
  entry: Models.MoodEntry
  day: DayPagePassThrough
  stack: ReturnType<typeof useDaySurfaceStack>
  reply: ReturnType<typeof useReplySend>
  replying: boolean
  backLabel: string
  onBack: () => void
  readOnly: boolean
  open: boolean
}

export const LoadedDay = ({ entry, day, stack, reply, replying, backLabel, onBack, readOnly, open }: LoadedDayProps) => {
  if (replying && reply.draft !== null) {
    return (
      <ReplyPage
        entry={entry}
        draft={reply.draft}
        onChangeText={reply.setText}
        onSend={() => void reply.actions.send()}
        onCancel={onBack}
      />
    )
  }
  const root = entry.id === day.entry?.id
  const readingFirst = stack.origin === 'today' && root && day.origin === 'reopened'
  return (
    <DayPage
      {...day}
      entry={entry}
      origin={root ? day.origin : 'reopened'}
      backLabel={backLabel}
      presentation={readingFirst ? 'reading-first' : 'entry-first'}
      onOpenDay={stack.push.day}
      safetyConcern={root && day.safetyConcern}
      onClose={onBack}
      onAddWords={root ? day.onAddWords : undefined}
      onEditToday={root ? day.onEditToday : undefined}
      onContinueWords={root ? day.onContinueWords : undefined}
      onSeeLabel={stack.push.label}
      surfaceActive={open}
      nightSlot={stack.origin === 'today' ? undefined : <NightSlot entry={entry} onOpenDream={stack.push.dream} />}
      onReply={readOnly ? undefined : (turn) => {
        if (reply.begin(entry.id, turn)) stack.push.reply(entry.id, turn)
      }}
    />
  )
}
