import { useCallback, useMemo } from 'react'
import { FlatList, Text, View, type NativeSyntheticEvent, type NativeScrollEvent } from 'react-native'
import { sizes, spacing, typography } from '@tides/styleguide'
import { QuietAction } from '@tides/ui'
import { useTheme } from '@tides/ui/theme'
import { useCappedLineHeight } from '../../../../common/hooks/use-capped-line-height'
import { useTranslate } from '../../../language'
import { useLabelHeading } from './hooks/use-label-heading'
import { useLabelPage } from './hooks/use-label-page'
import { monthSectionsOf, type MonthSection as MonthSectionData } from './lib/month-sections'
import { MonthSection } from './month-section'
import { PageLine } from './page-line'
import { stylesFor } from './styles'

type LabelPageProps = {
  labelId: string
  onBack: () => void
  onOpenDay?: ((moodEntryId: string) => void) | undefined
  withBackAction?: boolean
  onScroll?: ((event: NativeSyntheticEvent<NativeScrollEvent>) => void) | undefined
  bottomInset?: number
  topInset?: number
}

const keyOf = (section: MonthSectionData) => section.key

export const LabelPage = ({
  labelId,
  onBack,
  onOpenDay,
  bottomInset = spacing[10],
  topInset = 0,
  withBackAction = true,
  onScroll,
}: LabelPageProps) => {
  const t = useTranslate()
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  const titleLineHeight = useCappedLineHeight(typography.title1.lineHeight, sizes.fontScaleCeiling.title)
  const { label, rows, status, load } = useLabelPage(labelId)
  const heading = useLabelHeading(label)
  const sections = useMemo(() => monthSectionsOf(rows), [rows])
  const currentYear = new Date().getFullYear()

  const handleEndReached = useCallback(() => {
    if (status === 'ready') void load()
  }, [status, load])

  const renderSection = useCallback(
    ({ item, index }: { item: MonthSectionData; index: number }) => (
      <MonthSection section={item} first={index === 0} showYear={item.year !== currentYear} onOpenDay={onOpenDay} />
    ),
    [currentYear, onOpenDay],
  )

  const header = (
    <View>
      {withBackAction ? (
        <View style={styles.back}>
          <QuietAction tone="secondary" scale="chrome" label={t('theme.page.back')} onPress={onBack} />
        </View>
      ) : null}
      {heading === null ? null : (
        <View style={styles.header}>
          {heading.eyebrow ? (
            <Text style={styles.eyebrow} maxFontSizeMultiplier={sizes.fontScaleCeiling.eyebrow}>
              {heading.eyebrow}
            </Text>
          ) : null}
          <Text
            accessibilityRole="header"
            style={[styles.title, { lineHeight: titleLineHeight }]}
            maxFontSizeMultiplier={sizes.fontScaleCeiling.title}
          >
            {heading.title}
          </Text>
          <Text style={styles.sub} maxFontSizeMultiplier={sizes.fontScaleCeiling.body}>
            {heading.sub}
          </Text>
        </View>
      )}
    </View>
  )

  const footer =
    status === 'error' ? (
      <PageLine text={t('theme.page.error')} onRetry={() => void load()} />
    ) : status === 'ready' && rows.length === 0 ? (
      <PageLine text={t('theme.page.empty')} />
    ) : null

  return (
    <View style={styles.root}>
      <FlatList
        onScroll={onScroll}
        scrollEventThrottle={16}
        data={sections}
        keyExtractor={keyOf}
        renderItem={renderSection}
        ListHeaderComponent={header}
        ListFooterComponent={footer}
        onEndReached={handleEndReached}
        onEndReachedThreshold={0.5}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.content, { paddingTop: topInset + spacing[4], paddingBottom: bottomInset }]}
      />
    </View>
  )
}
