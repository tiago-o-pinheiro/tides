import { ScrollView, StyleSheet, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { type TimeOfDay } from '@tides/astro'
import { layout, sizes, spacing } from '@tides/styleguide'
import { Button, EmptyState, IconButton, Plate, ScrollEdgeMask, SectionHeader } from '@tides/ui'
import { usePlatformFeature } from '@tides/ui/hooks/use-platform-feature'
import { byScheme, useTheme } from '@tides/ui/theme'
import { AtmosphereBackground } from '../../../../common/components'
import { useNowBand } from '../../../../common/hooks/use-now-band'
import { pickImageCell, type ImageBand, type ImageCell } from '../../../../common/lib/image-cell'
import { journeyCache } from '../../../../core/services/cache'
import { useAuth } from '../../../../core/services/auth'
import { useTranslate } from '../../../language'
import { useAwarenessView } from '../../awareness/hooks/use-awareness-view'
import {
  hasCheckedIn,
  isAwarenessDoorVisible,
  isAwarenessInvitable,
} from '../../awareness/lib/door-visible'
import { SupportOffer } from '../../components/support-offer'
import { moodColorIdxFromDescriptor } from '../../hooks/journey-entry-view'
import { astrologyOn } from '../../lib/astrology-on'
import { statusBarEdgeBand } from '../../lib/scroll-edge-bands'
import { trimmedName } from '../../lib/trimmed-name'
import { AwarenessInvite } from '../components/awareness-invite'
import { EssayShelf } from '../components/essay-shelf'
import { PageChromeRow } from '../../components/page-chrome-row'
import { NatalRow } from '../components/natal-row'
import { readNatalWheel, type NatalWheelModel } from '../components/natal-wheel'
import { NoticedCard } from '../components/noticed-card'
import { WordBars } from '../components/word-bars'
import { YouHeaderCard } from '../components/you-header-card'
import { useAffectField } from '../hooks/use-affect-field'
import { useNatalContent } from '../hooks/use-natal-content'
import { useScrollOffset } from '../hooks/use-scroll-offset'
import { mostChosenSlot } from '../lib/most-chosen-word'
import {
  countDistinctWordDays,
  WORDS_MIN_DAYS,
  WORDS_WINDOW_DAYS,
  wordDayCounts,
} from '../lib/word-day-counts'

type YouViewProps = {
  onBack: () => void
  onOpenSettings: () => void
  onOpenNatalSky: () => void
  onOpenAwareness: () => void
  onOpenSupport?: () => void
  supportActive?: boolean
  timeOfDay?: TimeOfDay
}

const headerCellOf = (band: ImageBand, slot: number | null, now: Date): ImageCell => ({
  band,
  word: pickImageCell({
    hour: now.getHours(),
    colorIdx: slot === null ? null : moodColorIdxFromDescriptor(slot, '', []),
  }).word,
})

const UNDRAWN_WHEEL: NatalWheelModel = {
  ascendant: null,
  midheaven: null,
  bodies: [],
}

export const YouView = ({
  onBack,
  onOpenSettings,
  onOpenNatalSky,
  onOpenAwareness,
  onOpenSupport,
  supportActive = false,
  timeOfDay = 'evening',
}: YouViewProps) => {
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  const t = useTranslate()
  const insets = useSafeAreaInsets()
  const { user } = useAuth()
  const astrologyEnabled = astrologyOn(user, usePlatformFeature('astrology'))
  const natal = useNatalContent(astrologyEnabled ? (user ?? null) : null)
  const essaysOn = usePlatformFeature('essays')
  const { view: awarenessView } = useAwarenessView()
  const { entries, hasField, hasError, isLoading } = useAffectField()
  const band = useNowBand()
  const { scrollY, handleScroll } = useScrollOffset()

  const now = new Date()
  const checkedIn = hasCheckedIn(entries.length, journeyCache.read())
  const isNewAccount = !isLoading && !hasError && !checkedIn
  const wordRows = wordDayCounts(entries, now, WORDS_WINDOW_DAYS)
  const wordDays = countDistinctWordDays(entries, now, WORDS_WINDOW_DAYS)
  const headerSlot = wordDays >= WORDS_MIN_DAYS ? mostChosenSlot(entries, now, WORDS_WINDOW_DAYS) : null
  const headerCell = isLoading ? null : headerCellOf(band, headerSlot, now)
  const wheelModel =
    natal.state === 'content' && natal.content.kind === 'ready'
      ? readNatalWheel(natal.chart)
      : UNDRAWN_WHEEL
  const showsNoticed = isAwarenessDoorVisible(awarenessView, checkedIn)
  const showsInvite =
    !supportActive &&
    user !== null &&
    isAwarenessInvitable({
      offerable: user.awarenessOfferable,
      consent: user.awarenessConsent,
      hasCheckedIn: checkedIn,
      dismissed: false,
    })

  return (
    <View style={styles.root}>
      <AtmosphereBackground timeOfDay={timeOfDay}>
        <ScrollEdgeMask {...statusBarEdgeBand(insets.top)} scrollY={scrollY} everyScheme restUntil={0}>
          <ScrollView
            style={styles.scroll}
            contentContainerStyle={[
              styles.content,
              {
                paddingTop: insets.top + sizes.composer.topBar + spacing[4],
                paddingBottom: insets.bottom + spacing[14],
              },
            ]}
            showsVerticalScrollIndicator={false}
            scrollEventThrottle={16}
            onScroll={handleScroll}
          >
            <YouHeaderCard cell={headerCell} name={trimmedName(user?.name)} isLoading={isLoading} />

            {supportActive && onOpenSupport ? (
              <SupportOffer
                align="start"
                inset="flush"
                label={t('today.support.offer')}
                accessibilityLabel={t('today.support.offer-a11y')}
                onPress={onOpenSupport}
              />
            ) : null}

            {awarenessView !== null && showsNoticed ? (
              <NoticedCard view={awarenessView} onOpenAwareness={onOpenAwareness} />
            ) : user !== null ? (
              <AwarenessInvite userId={user.id} invitable={showsInvite} />
            ) : null}

            {isNewAccount ? (
              <Plate>
                <EmptyState
                  title={t('you.empty.title')}
                  body={t('you.empty.body')}
                  action={
                    <Button
                      size="compact"
                      variant="secondary"
                      label={t('journey.empty.cta')}
                      onPress={onBack}
                    />
                  }
                />
              </Plate>
            ) : isLoading ? null : (
              <View style={styles.block}>
                <SectionHeader title={t('you.words.title')} />
                <WordBars
                  rows={wordRows}
                  totalDays={wordDays}
                  state={hasError && !hasField ? 'unavailable' : 'ready'}
                />
              </View>
            )}

            {essaysOn ? <EssayShelf safetyActive={supportActive} /> : null}

            {astrologyEnabled ? <NatalRow model={wheelModel} onPress={onOpenNatalSky} /> : null}
          </ScrollView>
        </ScrollEdgeMask>
        <PageChromeRow>
          <IconButton
            glyph="back"
            floating
            onPress={onBack}
            accessibilityLabel={t('you.settings.action.back')}
          />
          <IconButton
            glyph="settings"
            floating
            onPress={onOpenSettings}
            accessibilityLabel={t('you.settings.title')}
          />
        </PageChromeRow>
      </AtmosphereBackground>
    </View>
  )
}

const stylesFor = byScheme((colors) => StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background.base,
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: layout.screenGutter,
    gap: spacing[6],
  },
  block: {
    gap: spacing[3],
  },
}))
