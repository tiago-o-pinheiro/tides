import { VIEWS } from '../../core/routing/views'
import { PeriodControl, usePeriodChoice } from '../../ui/period-control'
import { ViewHeader } from '../../ui/view-header'
import { FilterRow } from './filter-row'
import {
  DAY_OPTIONS,
  DEFAULT_MOOD_SKY_BASIS,
  DEFAULT_MOOD_SKY_DAYS,
  DEFAULT_MOOD_SKY_LANGUAGE,
  MOOD_SKY_BASES,
  MOOD_SKY_BASIS_KEY,
  MOOD_SKY_DAYS,
  MOOD_SKY_DAYS_KEY,
  MOOD_SKY_LANGUAGES,
  MOOD_SKY_LANGUAGE_KEY,
} from './mood-sky-choices'
import { MoodMixPlate } from './mood-mix-plate'
import { MoodSignPlate } from './mood-sign-plate'
import { MoodSkyTiles } from './mood-sky-tiles'
import { MoodTimePlate } from './mood-time-plate'
import { SkyLayerHeading } from './sky-layer-heading'
import { SunSignsPlate } from './sun-signs-plate'

export const MoodSkyView = () => {
  const [days, setDays] = usePeriodChoice(MOOD_SKY_DAYS_KEY, MOOD_SKY_DAYS, DEFAULT_MOOD_SKY_DAYS)
  const [language, setLanguage] = usePeriodChoice(MOOD_SKY_LANGUAGE_KEY, MOOD_SKY_LANGUAGES, DEFAULT_MOOD_SKY_LANGUAGE)
  const [basis, setBasis] = usePeriodChoice(MOOD_SKY_BASIS_KEY, MOOD_SKY_BASES, DEFAULT_MOOD_SKY_BASIS)
  const choice = { days, language, basis }

  return (
    <>
      <ViewHeader
        title={VIEWS['mood-sky'].label}
        question={VIEWS['mood-sky'].question}
        slot={<PeriodControl label="Period" options={DAY_OPTIONS} value={days} onChange={setDays} />}
      />
      <div className="view-body">
        <FilterRow choice={choice} onLanguage={setLanguage} onBasis={setBasis} />
        <MoodSkyTiles choice={choice} />
        <div className="plate-grid">
          <MoodMixPlate choice={choice} />
          <MoodTimePlate choice={choice} />
        </div>
        <SkyLayerHeading choice={choice} />
        <div className="plate-grid">
          <SunSignsPlate choice={choice} />
          <MoodSignPlate choice={choice} />
        </div>
      </div>
    </>
  )
}
