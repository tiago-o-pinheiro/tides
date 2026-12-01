import { ScrollView, Text, View } from 'react-native'
import Animated from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { type Models } from '@tides/models'
import { sizes, spacing, typography } from '@tides/styleguide'
import { PlateGroup, PlateRow, QuietAction, ScrollEdgeMask, SectionHeader } from '@tides/ui'
import { useTheme } from '@tides/ui/theme'
import { useArrivalEntering } from '../../../../common/hooks/use-arrival-entering'
import { useCappedLineHeight } from '../../../../common/hooks/use-capped-line-height'
import { useTranslate } from '../../../language'
import { civilDateOfKey, nightBeforeKey } from '../../hooks/diary-day-key'
import { formatPageDateLabel, weekdayLongKey } from '../../hooks/journey-date'
import { moodLabelFromDescriptor } from '../../hooks/journey-entry-view'
import { statusBarEdgeBand } from '../../lib/scroll-edge-bands'
import { MOOD_WORD_KEYS } from '../../tides.layout'
import { useScrollOffset } from '../../you/hooks/use-scroll-offset'
import { PageLine } from '../label-page/page-line'
import { PageBackPill } from '../page-back-pill'
import { PageChromeRow } from '../page-chrome-row'
import { DreamPageSkeleton } from './dream-page-skeleton'
import { DreamWordsPlate } from './dream-words-plate'
import { useDreamPage } from './hooks/use-dream-page'
import { useDreamWords } from './hooks/use-dream-words'
import { stylesFor } from './styles'

type DreamPageProps = {
  dreamId: string
  backLabel: string
  onBack: () => void
  onOpenDay: (entryId: string) => void
  canEdit?: ((dream: Models.DreamEntry) => boolean) | undefined
  onEdit?: ((dream: Models.DreamEntry) => void) | undefined
}

const TITLE_CEILING = sizes.fontScaleCeiling.title
const EYEBROW_CEILING = sizes.fontScaleCeiling.eyebrow
const BODY_CEILING = sizes.fontScaleCeiling.body

export const DreamPage = ({ dreamId, backLabel, onBack, onOpenDay, canEdit, onEdit }: DreamPageProps) => {
  const t = useTranslate()
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  const insets = useSafeAreaInsets()
  const { page, failed, retry } = useDreamPage(dreamId)
  const dreamWords = useDreamWords(page?.dream.localDayKey ?? '')
  const arrival = useArrivalEntering(page !== null)
  const { scrollY, handleScroll } = useScrollOffset()
  const titleLineHeight = useCappedLineHeight(typography.title2.lineHeight, TITLE_CEILING)
  const textLineHeight = useCappedLineHeight(typography.reading.lineHeight, BODY_CEILING)

  if (page === null && !failed) return <DreamPageSkeleton backLabel={backLabel} onBack={onBack} />

  if (page === null) {
    return (
      <View style={styles.root}>
        <PageChromeRow>
          <PageBackPill label={backLabel} onPress={onBack} />
        </PageChromeRow>
        <View style={{ paddingTop: insets.top + sizes.composer.topBar }}>
          <PageLine text={t('dream.page.error')} onRetry={() => void retry()} />
        </View>
      </View>
    )
  }

  const { dream, before, after } = page
  const night = nightBeforeKey(dream.localDayKey)
  const waking = civilDateOfKey(dream.localDayKey)
  const word = moodLabelFromDescriptor(
    dream.moodSlot,
    dream.descriptor,
    MOOD_WORD_KEYS.map((key) => t(key)),
    t('journey.mood.fallback'),
  )
  const neighbours = [
    { key: 'before', link: before, label: 'dream.page.before' },
    { key: 'after', link: after, label: 'dream.page.after' },
  ] as const

  return (
    <Animated.View style={styles.root} {...arrival}>
      <ScrollEdgeMask {...statusBarEdgeBand(insets.top)} scrollY={scrollY} everyScheme>
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={[styles.content, { paddingTop: insets.top + sizes.composer.topBar + spacing[4], paddingBottom: insets.bottom + spacing[14] }]}
          showsVerticalScrollIndicator={false}
          scrollEventThrottle={16}
          onScroll={handleScroll}
        >
          <Text style={styles.eyebrow} maxFontSizeMultiplier={EYEBROW_CEILING}>
            {formatPageDateLabel(night, t, false)}
          </Text>
          <Text
            style={[styles.title, { lineHeight: titleLineHeight }]}
            accessibilityRole="header"
            maxFontSizeMultiplier={TITLE_CEILING}
          >
            {t('dream.page.title', {
              before: t(weekdayLongKey(night.getDay())),
              after: t(weekdayLongKey(waking.getDay())),
            })}
          </Text>
          <Text style={styles.word} maxFontSizeMultiplier={TITLE_CEILING}>
            {word}
          </Text>
          <Text style={[styles.text, { lineHeight: textLineHeight }]} selectable maxFontSizeMultiplier={BODY_CEILING}>
            {dream.text}
          </Text>
          {onEdit && canEdit?.(dream) ? (
            <View style={styles.edit}>
              <QuietAction tone="tertiary" label={t('dream.page.edit')} onPress={() => onEdit(dream)} />
            </View>
          ) : null}
          {dreamWords.kept === null && !dreamWords.hasLetGo ? null : (
            <View style={styles.keptWords}>
              <DreamWordsPlate
                kept={dreamWords.kept}
                hasLetGo={dreamWords.hasLetGo}
                onContinue={onEdit && canEdit?.(dream) ? () => onEdit(dream) : undefined}
                onLetGo={() => void dreamWords.letGo()}
                onUndo={() => void dreamWords.undo()}
              />
            </View>
          )}
          {before === null && after === null ? null : (
            <View style={styles.between}>
              <View style={styles.header}>
                <SectionHeader title={t('dream.page.between.title')} sub={t('dream.page.between.sub')} />
              </View>
              <PlateGroup>
                {neighbours.map(({ key, link, label }) =>
                  link === null ? null : (
                    <PlateRow
                      key={key}
                      label={t(label, { date: formatPageDateLabel(civilDateOfKey(link.localDayKey), t, false) })}
                      sub={link.title ?? link.descriptor}
                      onPress={() => onOpenDay(link.moodEntryId)}
                    />
                  ),
                )}
              </PlateGroup>
            </View>
          )}
        </ScrollView>
      </ScrollEdgeMask>
      <PageChromeRow>
        <PageBackPill label={backLabel} onPress={onBack} />
      </PageChromeRow>
    </Animated.View>
  )
}
