import { useRef, useState } from 'react'
import Animated from 'react-native-reanimated'
import { type Models } from '@tides/models'
import { UndoNotice } from '@tides/ui'
import { useLanguage, useTranslate } from '../../../../language'
import { useThreadChoice } from '../../../components/day-page/hooks/use-thread-choice'
import { formatCapturedDateLabel } from '../../../hooks/journey-date'
import { useKeptThread } from '../../../hooks/use-kept-thread'
import { type ResumingThread } from '../../../lib/resuming-thread'
import { useBoxCrossfade } from '../../hooks/use-box-crossfade'
import { useBoxLayout } from '../../hooks/use-box-layout'
import { shortenLabel } from '../lib/shorten-label'
import { ThreadBlock } from '../thread-block'
import { useLetGo } from './hooks/use-let-go'

type StillOpenRowProps = {
  item: Models.OpenThread
  kept: ReturnType<typeof useKeptThread>
  lettingGoId: string | null
  active: boolean
  onLetGoStart: (id: string) => void
  onDropped: () => void
  onResume: (thread: ResumingThread) => void
}

const capitalizeFirst = (text: string, locale: string) => text.charAt(0).toLocaleUpperCase(locale) + text.slice(1)

export const StillOpenRow = ({ item, kept, lettingGoId, active, onLetGoStart, onDropped, onResume }: StillOpenRowProps) => {
  const t = useTranslate()
  const { language } = useLanguage()
  const choice = useThreadChoice(item.sourceEntryId)
  const crossfade = useBoxCrossfade()
  const layout = useBoxLayout()
  const busy = useRef(false)
  const [pending, setPending] = useState(false)
  const isKept = item.state === 'kept' || kept.thread?.sourceEntryId === item.sourceEntryId
  const label = capitalizeFirst(item.label, language)

  const commitLetGo = async (): Promise<boolean> => {
    const committed = await (isKept ? kept.drop : choice.drop)()
    if (committed) onDropped()
    return committed
  }
  const { phase, letGo, undo } = useLetGo({
    id: item.sourceEntryId,
    lettingGoId,
    active,
    onStart: onLetGoStart,
    commit: commitLetGo,
  })

  const handleContinue = async (): Promise<void> => {
    if (busy.current) return
    busy.current = true
    setPending(true)
    const offer = await choice.resume()
    const threadId = offer?.threadId ?? null
    if (threadId !== null) onResume({ threadId, label: offer?.label ?? item.label, sourceEntryId: item.sourceEntryId })
    busy.current = false
    setPending(false)
  }

  return (
    <Animated.View {...layout}>
      {phase === 'open' ? (
        <Animated.View key="open" {...crossfade}>
          <ThreadBlock
            label={label}
            dateLabel={formatCapturedDateLabel(new Date(item.capturedAt), t, false)}
            isKept={isKept}
            pending={pending}
            onContinue={() => void handleContinue()}
            onLetGo={letGo}
          />
        </Animated.View>
      ) : (
        <Animated.View key="undo" {...crossfade}>
          <UndoNotice
            message={t('echoes.open.dropped', { label: shortenLabel(label) })}
            actionLabel={t('echoes.open.undo')}
            actionAccessibilityLabel={t('echoes.open.undo.a11y', { label: shortenLabel(label) })}
            onUndo={undo}
            fading={phase === 'fading'}
          />
        </Animated.View>
      )}
    </Animated.View>
  )
}
