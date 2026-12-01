import Animated from 'react-native-reanimated'
import { type Models } from '@tides/models'
import { BoxHeader, PlateGroup } from '@tides/ui'
import { useLanguage, useTranslate } from '../../../language'
import { formatCapturedDateLabel } from '../../hooks/journey-date'
import { selectTalked } from '../lib/select-talked'
import { sectionMotion } from '../section-motion'
import { type SectionMotionProps } from '../section-motion.types'
import { ThemeChips } from './theme-chips'
import { ThemeRow } from './theme-row'
import { ThemesFirstDay } from './themes-first-day'

export type ThemesBoxProps = SectionMotionProps & {
  firstDay?: boolean
  overview: Models.EchoesOverview
  onOpenLabel: (label: Models.LabelSummary) => void
}

export const ThemesBox = ({ overview, onOpenLabel, entering, layout, firstDay = false }: ThemesBoxProps) => {
  const t = useTranslate()
  const { language } = useLanguage()
  const { themes, groups } = selectTalked(overview, t, language)
  if (themes.length === 0 && groups.length === 0) {
    return firstDay ? (
      <Animated.View {...sectionMotion({ entering, layout })}>
        <ThemesFirstDay />
      </Animated.View>
    ) : null
  }

  return (
    <Animated.View {...sectionMotion({ entering, layout })}>
      <PlateGroup
        header={<BoxHeader title={t('echoes.talked.title')} sub={t('echoes.talked.sub')} />}
        footer={groups.length === 0 ? undefined : <ThemeChips groups={groups} onOpenLabel={onOpenLabel} />}
      >
        {themes.map(({ label, word, capturedAt, source }) => (
          <ThemeRow
            key={label.labelId}
            label={label}
            word={word}
            dateLabel={formatCapturedDateLabel(
              new Date(source.localDayKey ? `${source.localDayKey}T12:00:00` : capturedAt),
              t,
              false,
            )}
            onOpenLabel={onOpenLabel}
          />
        ))}
      </PlateGroup>
    </Animated.View>
  )
}
