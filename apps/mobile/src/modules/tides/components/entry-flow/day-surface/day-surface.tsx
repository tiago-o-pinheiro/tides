import { type ComponentProps } from 'react'
import { Keyboard, StyleSheet, View } from 'react-native'
import Animated, { type SharedValue } from 'react-native-reanimated'
import { opacity } from '@tides/styleguide'
import { type Models } from '@tides/models'
import { type TranslationKey } from '@tides/translations'
import { useTranslate } from '../../../../language'
import { dayKeyOfDate } from '../../../hooks/diary-day-key'
import { DayPage } from '../../day-page'
import { useDayEntryState } from '../../day-page/hooks/use-day-entry-state'
import { DreamComposer } from '../../dream-composer'
import { DreamPage } from '../../dream-page'
import { useSurfaceFade } from '../composer-surface/hooks/use-surface-fade'
import { styles } from '../compose-flow/styles'
import { useDaySurfaceStack, type SurfaceOrigin, type SurfacePage } from '../hooks/use-day-surface-stack'
import { useHardwareBack } from '../hooks/use-hardware-back'
import { useReplySend } from '../reply-face/hooks/use-reply-send'
import { DayLoadFailed } from './day-load-failed'
import { DayMissing } from './day-missing'
import { DayLoadGate } from './day-load-gate'
import { LabelSurface } from './label-surface'
import { LoadedDay, type LoadedDayProps } from './loaded-day'
import { SkyView } from '../../../views/Sky.view'
import { WeeklyLetterPage } from '../../weekly-letter-page'

type DaySurfaceProps = Omit<ComponentProps<typeof DayPage>, 'backLabel'> & {
  open: boolean
  openProgress: SharedValue<number>
  readOnly: boolean
}

type RoutedDayProps = {
  entryId: string
  day: Omit<LoadedDayProps, 'entry'>
}

const RoutedDay = ({ entryId, day }: RoutedDayProps) => {
  const { entry, status, retry } = useDayEntryState({ entryId, known: null })
  if (status === 'missing') return <DayMissing backLabel={day.backLabel} onBack={day.onBack} />
  if (status === 'error') return <DayLoadFailed backLabel={day.backLabel} onBack={day.onBack} onRetry={retry} />
  return (
    <DayLoadGate entry={entry} backLabel={day.backLabel} onBack={day.onBack}>
      {entry !== null ? <LoadedDay entry={entry} {...day} /> : null}
    </DayLoadGate>
  )
}

const ORIGIN_BACK_KEY = {
  diary: 'nav.journey',
  ecos: 'nav.notice',
  today: 'nav.today',
} as const satisfies Record<SurfaceOrigin, TranslationKey>

const phaseKeyOf = (page: SurfacePage): string | null => {
  switch (page.kind) {
    case 'weekly': return `weekly:${page.weekly.id}`
    case 'sky': return 'sky'
    case 'label': return null
    case 'dream': return `dream:${page.dreamId}`
    case 'dream-compose': return `dream-compose:${page.nightDayKey}`
    case 'day':
    case 'reply': return `${page.kind}:${page.entryId}`
  }
}

export const DaySurface = ({ open, openProgress, readOnly, ...props }: DaySurfaceProps) => {
  const stack = useDaySurfaceStack({ origin: 'today', page: { kind: 'day', entryId: props.entry.id } })
  return <DaySurfacePages {...props} open={open} openProgress={openProgress} readOnly={readOnly} stack={stack} />
}

type DaySurfacePagesProps = Omit<DaySurfaceProps, 'entry'> & {
  entry?: Models.MoodEntry
  stack: ReturnType<typeof useDaySurfaceStack>
  onOpenPaywall?: () => void
  onDreamSaved?: (dream: Models.DreamEntry) => void
}

export const DaySurfacePages = ({ open, openProgress, readOnly, stack, onOpenPaywall, onDreamSaved, ...props }: DaySurfacePagesProps) => {
  const reply = useReplySend({
    onSent: () => {
      Keyboard.dismiss()
      stack.back()
    },
    onFailure: (entryId, turn) => stack.push.reply(entryId, turn),
  })
  const { entering, phaseExiting } = useSurfaceFade(openProgress)
  const t = useTranslate()
  const page = stack.pages.at(-1) ?? null
  const backLabelAt = (index: number) => t(index > 0 ? 'theme.page.back' : ORIGIN_BACK_KEY[stack.origin])
  const back = () => {
    Keyboard.dismiss()
    if (page?.kind === 'reply') reply.actions.cancel()
    if (!stack.back()) props.onClose?.()
  }
  useHardwareBack(open && page?.kind !== 'dream-compose', back)

  if (page === null) return null
  const loadedDay: Omit<LoadedDayProps, 'entry'> = {
    day: props,
    stack,
    reply,
    replying: page.kind === 'reply',
    backLabel: backLabelAt(stack.pages.length - 1),
    onBack: back,
    readOnly,
    open,
  }
  const labelPages = stack.pages.filter((covered) => covered.kind === 'label')
  const phaseKey = phaseKeyOf(page)
  const editsToday = (dream: Models.DreamEntry) => !readOnly && dream.localDayKey === dayKeyOfDate(new Date())
  return (
    <View style={styles.flow}>
      {labelPages.map((label) => {
        const visible = label === page
        return (
          <Animated.View
            key={`label:${label.labelId}`}
            style={visible ? styles.flow : [StyleSheet.absoluteFill, { opacity: opacity.hidden }]}
            entering={entering}
            exiting={phaseExiting}
            pointerEvents={visible ? 'auto' : 'none'}
            accessibilityElementsHidden={!visible}
            importantForAccessibility={visible ? 'auto' : 'no-hide-descendants'}
          >
            <LabelSurface labelId={label.labelId} backLabel={backLabelAt(stack.pages.indexOf(label))} onBack={back} onOpenDay={stack.push.day} />
          </Animated.View>
        )
      })}
      {page.kind === 'label' ? null : (
        <Animated.View key={phaseKey} style={styles.flow} entering={entering} exiting={phaseExiting}>
          {page.kind === 'sky' ? (
            <SkyView
              backLabel={backLabelAt(stack.pages.length - 1)}
              onBack={back}
              {...(onOpenPaywall ? { onOpenPaywall } : {})}
            />
          ) : page.kind === 'weekly' ? (
            <WeeklyLetterPage weekly={page.weekly} onBack={back} />
          ) : page.kind === 'dream' ? (
            <DreamPage
              dreamId={page.dreamId}
              backLabel={backLabelAt(stack.pages.length - 1)}
              onBack={back}
              onOpenDay={stack.push.day}
              canEdit={editsToday}
              onEdit={readOnly ? undefined : (dream) => stack.push.compose(dream.localDayKey, dream)}
            />
          ) : page.kind === 'dream-compose' ? (
            <DreamComposer
              readOnly={readOnly}
              nightDayKey={page.nightDayKey}
              existing={page.dream}
              onSaved={(dream) => (page.dream === null ? onDreamSaved?.(dream) : stack.back())}
              onClose={back}
            />
          ) : props.entry && page.entryId === props.entry.id ? (
            <LoadedDay entry={props.entry} {...loadedDay} />
          ) : (
            <RoutedDay entryId={page.entryId} day={loadedDay} />
          )}
        </Animated.View>
      )}
    </View>
  )
}
