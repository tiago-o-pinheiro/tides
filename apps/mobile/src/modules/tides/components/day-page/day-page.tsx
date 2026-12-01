import { useState, type ReactNode } from 'react'
import { Text, useWindowDimensions, View, type LayoutChangeEvent } from 'react-native'
import Animated from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { type Models } from '@tides/models'
import type { KeptWordsOnDay } from '../../../../core/services/cache'
import { sizes, spacing, typography } from '@tides/styleguide'
import { FooterApron, FooterEdgeFalloff, ScrollEdgeMask, SectionHeader } from '@tides/ui'
import { useTheme } from '@tides/ui/theme'
import { useHazeClearance } from '../../../../common/components'
import { CellCover } from '../../../../common/components/cell-image'
import { useCappedLineHeight } from '../../../../common/hooks/use-capped-line-height'
import { useTranslate } from '../../../language'
import { useReadingWaitStage } from '../../hooks/use-reading-wait-stage'
import { formatPageDateLabel } from '../../hooks/journey-date'
import { entryImageCell } from '../../lib/entry-image-cell'
import { MOOD_WORD_KEYS } from '../../tides.layout'
import { coverChromeGeometry, statusBarEdgeBand } from '../../lib/scroll-edge-bands'
import { useAnimatedCoverScroll } from '../../you/hooks/use-animated-cover-scroll'
import { DayPageChrome } from './day-page-chrome'
import { useDayExtras } from './hooks/use-day-extras'
import { useDayReading } from './hooks/use-day-reading'
import { useKeptWords } from './hooks/use-kept-words'
import { useTitleArrival } from './hooks/use-title-arrival'
import { useThreadChoice } from './hooks/use-thread-choice'
import { KeptWordsPlate } from './kept-words-plate'
import { dayBlocksOf, type DayBlock, type DayPresentation } from './lib/day-blocks'
import { dayMoodOf } from './lib/day-mood'
import { DayEntryBlock } from './day-entry-block'
import { DayReadingBlock } from './day-reading-block'
import { ReplyBlock } from './reply-block'
import { ThreadCard } from './thread-card'
import { TitleReserve } from './title-reserve'
import { stylesFor } from './styles'

export type DayPageOrigin = 'composer' | 'reopened'

type DayPageProps = {
  entry: Models.MoodEntry
  origin: DayPageOrigin
  backLabel: string
  safetyConcern: boolean
  onClose?: (() => void) | undefined
  footer?: ReactNode
  nightSlot?: ReactNode
  afterThread?: ReactNode
  presentation?: DayPresentation
  onAddWords?: (() => void) | undefined
  onOpenDay?: ((entryId: string) => void) | undefined
  onEditToday?: (() => void) | undefined
  onContinueWords?: ((kept: KeptWordsOnDay) => void) | undefined
  onOpenSupport?: (() => void) | undefined
  onReply?: ((turn: 1 | 2) => void) | undefined
  onSeeLabel?: ((labelId: string) => void) | undefined
  surfaceActive?: boolean
}

const TITLE_CEILING = sizes.fontScaleCeiling.title
const EYEBROW_CEILING = sizes.fontScaleCeiling.eyebrow
const LABEL_CEILING = sizes.field.fontScaleCeiling.note
const REST_STAGE = 3

export const DayPage = ({
  entry,
  origin,
  backLabel,
  safetyConcern,
  onClose,
  presentation: requestedPresentation = 'entry-first',
  onAddWords,
  onOpenDay,
  onEditToday,
  onContinueWords,
  onOpenSupport,
  onReply,
  onSeeLabel,
  footer,
  nightSlot,
  afterThread,
  surfaceActive = true,
}: DayPageProps) => {
  const { colors, scheme } = useTheme()
  const styles = stylesFor(scheme)
  const t = useTranslate()
  const insets = useSafeAreaInsets()
  const { width } = useWindowDimensions()
  const { reading: dayReading } = useDayReading({ entry, safetyConcern })
  const { extras } = useDayExtras({ entryId: entry.id, readingArrived: dayReading.kind === 'reading' })
  const { keep, decline } = useThreadChoice(entry.id)
  const support =
    safetyConcern ||
    entry.safetyFlag === true ||
    dayReading.kind === 'support' ||
    extras?.support === true ||
    extras?.replies.some((reply) => reply.support) === true
  const cell = support ? null : entryImageCell(entry, MOOD_WORD_KEYS.map((key) => t(key)))
  const reading = support ? { kind: 'support' } as const : dayReading
  const replies = extras?.replies ?? []
  const thread = extras?.thread ?? null
  const kept = useKeptWords(entry.capturedAt)
  const coverHeight = width * sizes.cellImage.coverAspect
  const geometry = coverChromeGeometry(insets.top, coverHeight)
  const restUntil = cell ? geometry.restUntil : 0
  const { scrollY, scrollHandler, isOverCover } = useAnimatedCoverScroll(geometry.flipAt)
  const contentTop = insets.top + (onClose ? sizes.composer.topBar : 0) + spacing[4]
  const titleLineHeight = useCappedLineHeight(typography.title2.lineHeight, TITLE_CEILING)
  const eyebrowLineHeight = useCappedLineHeight(typography.eyebrow.lineHeight, EYEBROW_CEILING)
  const mood = dayMoodOf(entry, t)
  const hasMood = mood.moodWord !== ''
  const words = entry.reflection.trim()
  const title = reading.kind === 'reading' ? reading.reading.title : null
  const fromComposer = origin === 'composer'
  const { shows, leadsUnderEyebrow, allowsExtras, reservesTitle, presentation } = dayBlocksOf({
    hasMood,
    fromComposer,
    hasTitle: title !== null,
    hasWords: words.length > 0,
    canAddWords: onAddWords !== undefined,
    hasKept: kept !== null,
    readingKind: reading.kind,
    hasReplies: replies.length > 0,
    hasThread: thread?.state === 'open' || thread?.state === 'kept',
    support,
    presentation: requestedPresentation,
  })
  const waitStage = useReadingWaitStage(reading.kind === 'waiting' ? entry : null)
  const titleArrival = useTitleArrival(reservesTitle)
  const underEyebrow = (block: DayBlock) => (leadsUnderEyebrow === block ? styles.underEyebrow : null)
  const readingBlockProps = {
    reading,
    style: [styles.group, underEyebrow('slip')],
    canReply: allowsExtras && extras?.canReply === true,
    turns: replies.length,
    support,
    waitStage,
    onReply: onReply ? () => onReply(1) : undefined,
    onOpenDay,
    onOpenSupport,
  }
  const entryBlockProps = {
    entryId: entry.id,
    style: [styles.group, underEyebrow('text')],
    mood,
    words,
    labels: allowsExtras && extras ? extras.labels : null,
    showsAddWords: shows.addWords,
    fold: presentation === 'reading-first' ? ('plain' as const) : ('falloff' as const),
    onAddWords,
    onEditToday,
    onSeeLabel,
  }
  const [footerHeight, setFooterHeight] = useState<number | null>(null)
  const hasFooter = footer !== undefined && footer !== null
  const footerLift = insets.bottom + sizes.onboardingFooterLift
  useHazeClearance(hasFooter ? footerHeight : null)

  const handleFooterLayout = (event: LayoutChangeEvent) => {
    const { height } = event.nativeEvent.layout
    setFooterHeight((previous) => (previous === height ? previous : height))
  }

  return (
    <View style={styles.root}>
      <ScrollEdgeMask {...statusBarEdgeBand(insets.top)} scrollY={scrollY} everyScheme restUntil={restUntil}>
        <Animated.ScrollView
          style={styles.scroll}
          contentContainerStyle={[styles.content, { paddingTop: cell ? 0 : contentTop }, { paddingBottom: hasFooter ? (footerHeight ?? 0) + spacing[6] : insets.bottom + spacing[14] }]}
          showsVerticalScrollIndicator={false}
          scrollEventThrottle={16}
          onScroll={scrollHandler}
        >
          {cell ? (
            <View style={styles.cover}>
              <CellCover cell={cell} height={coverHeight} ownsStatusBar={isOverCover && surfaceActive} />
            </View>
          ) : null}
          <Text style={[styles.eyebrow, cell ? styles.eyebrowOnCover : null, { lineHeight: eyebrowLineHeight }]} maxFontSizeMultiplier={EYEBROW_CEILING}>
            {formatPageDateLabel(new Date(entry.capturedAt), t, true)}
          </Text>
          {nightSlot}
          {shows.saved ? (
            <Text style={styles.saved} maxFontSizeMultiplier={LABEL_CEILING}>
              {t('day.saved')}
            </Text>
          ) : null}

          {title !== null ? (
            <Animated.Text
              {...titleArrival}
              style={[styles.title, { lineHeight: titleLineHeight }, underEyebrow('title')]}
              accessibilityRole="header"
              maxFontSizeMultiplier={TITLE_CEILING}
            >
              {title}
            </Animated.Text>
          ) : null}

          {words.length > 0 ? (
            <TitleReserve
              reserving={reservesTitle && waitStage < REST_STAGE}
              replacedByTitle={title !== null}
              lineHeight={titleLineHeight}
              topGap={leadsUnderEyebrow === 'title' ? spacing[3] : spacing[6]}
            />
          ) : null}

          {presentation === 'reading-first' ? <DayReadingBlock {...readingBlockProps} /> : null}

          {shows.text ? <DayEntryBlock {...entryBlockProps} /> : null}

          {kept ? (
            <View style={[styles.kept, underEyebrow('kept')]}>
              <KeptWordsPlate kept={kept} onContinue={onContinueWords} />
            </View>
          ) : null}

          {shows.off ? (
            <Text style={[styles.off, underEyebrow('off')]} maxFontSizeMultiplier={LABEL_CEILING}>
              {t('day.reading.off')}
            </Text>
          ) : null}

          {presentation === 'entry-first' ? <DayReadingBlock {...readingBlockProps} /> : null}

          {shows.replies ? (
            <View style={styles.group}>
              <SectionHeader title={t('day.reply.title')} />
              <ReplyBlock replies={replies} canReply={extras?.canReply === true} support={support} onReply={onReply} />
            </View>
          ) : null}

          {shows.thread && thread ? (
            <View style={styles.thread}>
              <ThreadCard thread={thread} onKeep={() => void keep()} onDecline={() => void decline()} />
            </View>
          ) : null}

          {fromComposer && !support && (reading.kind === 'reading' || reading.kind === 'off') ? afterThread : null}
        </Animated.ScrollView>
      </ScrollEdgeMask>
      {onClose ? (
        <DayPageChrome
          fromComposer={fromComposer}
          backLabel={backLabel}
          onImage={cell !== null && isOverCover}
          onClose={onClose}
        />
      ) : null}
      {hasFooter ? (
        <View style={[styles.footer, { paddingBottom: footerLift }]} onLayout={handleFooterLayout}>
          <FooterApron color={colors.background.base} height={footerLift} />
          <View pointerEvents="none" style={styles.footerGround} />
          <FooterEdgeFalloff color={colors.background.base} height={sizes.onboardingFooterFalloff} />
          <View style={styles.footerContent}>{footer}</View>
        </View>
      ) : null}
    </View>
  )
}
