import { View, useWindowDimensions } from 'react-native'
import { sizes, typography } from '@tides/styleguide'
import { Plate, SectionHeader, Skeleton, SkeletonBlock, SkeletonLine, SkeletonText } from '@tides/ui'
import { useTheme } from '@tides/ui/theme'
import { useCappedLineHeight } from '../../../../../common/hooks/use-capped-line-height'
import { useAuth } from '../../../../../core/services/auth'
import { useTranslate } from '../../../../language'
import { PageBackPill } from '../../page-back-pill'
import { PageChromeRow } from '../../page-chrome-row'
import { TidesSignature } from '../../tides-signature'
import { styles } from './styles'

type DayPageSkeletonProps = {
  backLabel: string
  onBack: () => void
}

const TITLE_CEILING = sizes.fontScaleCeiling.title
const EYEBROW_CEILING = sizes.fontScaleCeiling.eyebrow
const BODY_CEILING = sizes.fontScaleCeiling.body

const EntryGroup = () => {
  const t = useTranslate()
  const moodLineHeight = useCappedLineHeight(typography.dayMoodWord.lineHeight, TITLE_CEILING)
  const textLineHeight = useCappedLineHeight(typography.reading.lineHeight, BODY_CEILING)

  return (
    <View style={styles.group}>
      <SectionHeader title={t('day.text.title')} />
      <Plate>
        <Skeleton>
          <SkeletonLine lineHeight={moodLineHeight} width={sizes.skeleton.moodWidth} />
          <View style={styles.pageText}>
            <SkeletonText lines={sizes.skeleton.pageLines} lineHeight={textLineHeight} />
          </View>
        </Skeleton>
      </Plate>
    </View>
  )
}

const ReadingGroup = () => {
  const t = useTranslate()
  const lineHeight = useCappedLineHeight(typography.voice.lineHeight, BODY_CEILING)

  return (
    <View style={styles.group}>
      <SectionHeader title={t('day.reading.title')} />
      <Plate variant="raised">
        <TidesSignature label={t('day.reading.signature')} breathing />
        <View style={styles.pageText}>
          <Skeleton>
            <SkeletonText lines={sizes.skeleton.pageLines} lineHeight={lineHeight} />
          </Skeleton>
        </View>
      </Plate>
    </View>
  )
}

export const DayPageSkeleton = ({ backLabel, onBack }: DayPageSkeletonProps) => {
  const { scheme } = useTheme()
  const t = useTranslate()
  const { user } = useAuth()
  const { width } = useWindowDimensions()
  const readingsEnabled = user?.aiReflectionsEnabled === true
  const eyebrowLineHeight = useCappedLineHeight(typography.eyebrow.lineHeight, EYEBROW_CEILING)
  const titleLineHeight = useCappedLineHeight(typography.title2.lineHeight, TITLE_CEILING)

  return (
    <View style={styles.root}>
      <PageChromeRow>
        <PageBackPill label={backLabel} onPress={onBack} onImage />
      </PageChromeRow>
      <View
        accessible
        accessibilityRole="progressbar"
        accessibilityLabel={t('day.loading')}
        accessibilityState={{ busy: true }}
        importantForAccessibility="yes"
      >
        <Skeleton breathing={false}>
          <SkeletonBlock height={width * sizes.cellImage.coverAspect} fadeShare={sizes.cellImage.fadeShare[scheme]} />
        </Skeleton>
        <View style={styles.content}>
          <Skeleton style={styles.date}>
            <SkeletonLine lineHeight={eyebrowLineHeight} width={sizes.skeleton.dateWidth} />
          </Skeleton>
          {readingsEnabled ? (
            <Skeleton style={styles.title}>
              <SkeletonLine lineHeight={titleLineHeight} width={sizes.skeleton.titleWidth} />
            </Skeleton>
          ) : null}
          <EntryGroup />
          {readingsEnabled ? <ReadingGroup /> : null}
        </View>
      </View>
    </View>
  )
}
