import type { InsightTemplate } from '../types'

import { seasonalSunAries } from './seasonal-sun-sign/aries'
import { seasonalSunTaurus } from './seasonal-sun-sign/taurus'
import { seasonalSunGemini } from './seasonal-sun-sign/gemini'
import { seasonalSunCancer } from './seasonal-sun-sign/cancer'
import { seasonalSunLeo } from './seasonal-sun-sign/leo'
import { seasonalSunVirgo } from './seasonal-sun-sign/virgo'
import { seasonalSunLibra } from './seasonal-sun-sign/libra'
import { seasonalSunScorpio } from './seasonal-sun-sign/scorpio'
import { seasonalSunSagittarius } from './seasonal-sun-sign/sagittarius'
import { seasonalSunCapricorn } from './seasonal-sun-sign/capricorn'
import { seasonalSunAquarius } from './seasonal-sun-sign/aquarius'
import { seasonalSunPisces } from './seasonal-sun-sign/pisces'

import { currentMoonMoodAries } from './current-moon-mood/aries'
import { currentMoonMoodTaurus } from './current-moon-mood/taurus'
import { currentMoonMoodGemini } from './current-moon-mood/gemini'
import { currentMoonMoodCancer } from './current-moon-mood/cancer'
import { currentMoonMoodLeo } from './current-moon-mood/leo'
import { currentMoonMoodVirgo } from './current-moon-mood/virgo'
import { currentMoonMoodLibra } from './current-moon-mood/libra'
import { currentMoonMoodScorpio } from './current-moon-mood/scorpio'
import { currentMoonMoodSagittarius } from './current-moon-mood/sagittarius'
import { currentMoonMoodCapricorn } from './current-moon-mood/capricorn'
import { currentMoonMoodAquarius } from './current-moon-mood/aquarius'
import { currentMoonMoodPisces } from './current-moon-mood/pisces'

import {
  transitAspectSunMoonConjunction,
  transitAspectSunMoonOpposition,
  transitAspectSunMoonSquare,
  transitAspectSunMoonSextile,
  transitAspectSunMoonTrine,
} from './transit-aspect-to-natal/sun-moon'
import {
  transitAspectMoonSunConjunction,
  transitAspectMoonSunOpposition,
  transitAspectMoonSunSquare,
  transitAspectMoonSunSextile,
  transitAspectMoonSunTrine,
} from './transit-aspect-to-natal/moon-sun'
import {
  transitAspectVenusMarsConjunction,
  transitAspectVenusMarsOpposition,
  transitAspectVenusMarsSquare,
  transitAspectVenusMarsSextile,
  transitAspectVenusMarsTrine,
} from './transit-aspect-to-natal/venus-mars'
import {
  transitAspectSunVenusConjunction,
  transitAspectSunVenusOpposition,
  transitAspectSunVenusSextile,
  transitAspectSunVenusSquare,
  transitAspectSunVenusTrine,
} from './transit-aspect-to-natal/sun-venus'
import {
  transitAspectSunMercuryConjunction,
  transitAspectSunMercuryOpposition,
  transitAspectSunMercurySextile,
  transitAspectSunMercurySquare,
  transitAspectSunMercuryTrine,
} from './transit-aspect-to-natal/sun-mercury'
import {
  transitAspectSunMarsConjunction,
  transitAspectSunMarsOpposition,
  transitAspectSunMarsSextile,
  transitAspectSunMarsSquare,
  transitAspectSunMarsTrine,
} from './transit-aspect-to-natal/sun-mars'
import {
  transitAspectSunAscConjunction,
  transitAspectSunAscOpposition,
  transitAspectSunAscSextile,
  transitAspectSunAscSquare,
  transitAspectSunAscTrine,
} from './transit-aspect-to-natal/sun-asc'
import {
  transitAspectSunMcConjunction,
  transitAspectSunMcOpposition,
  transitAspectSunMcSextile,
  transitAspectSunMcSquare,
  transitAspectSunMcTrine,
} from './transit-aspect-to-natal/sun-mc'
import {
  transitAspectVenusSunConjunction,
  transitAspectVenusSunOpposition,
  transitAspectVenusSunSextile,
  transitAspectVenusSunSquare,
  transitAspectVenusSunTrine,
} from './transit-aspect-to-natal/venus-sun'
import {
  transitAspectMoonVenusConjunction,
  transitAspectMoonVenusOpposition,
  transitAspectMoonVenusSquare,
  transitAspectMoonVenusSextile,
  transitAspectMoonVenusTrine,
} from './transit-aspect-to-natal/moon-venus'
import {
  transitAspectMoonMercuryConjunction,
  transitAspectMoonMercuryOpposition,
  transitAspectMoonMercurySquare,
  transitAspectMoonMercurySextile,
  transitAspectMoonMercuryTrine,
} from './transit-aspect-to-natal/moon-mercury'
import {
  transitAspectMoonMarsConjunction,
  transitAspectMoonMarsOpposition,
  transitAspectMoonMarsSquare,
  transitAspectMoonMarsSextile,
  transitAspectMoonMarsTrine,
} from './transit-aspect-to-natal/moon-mars'
import {
  transitAspectMoonAscConjunction,
  transitAspectMoonAscOpposition,
  transitAspectMoonAscSquare,
  transitAspectMoonAscSextile,
  transitAspectMoonAscTrine,
} from './transit-aspect-to-natal/moon-asc'
import {
  transitAspectMercurySunConjunction,
  transitAspectMercurySunOpposition,
  transitAspectMercurySunSquare,
  transitAspectMercurySunSextile,
  transitAspectMercurySunTrine,
} from './transit-aspect-to-natal/mercury-sun'
import {
  transitAspectMercuryMoonConjunction,
  transitAspectMercuryMoonOpposition,
  transitAspectMercuryMoonSquare,
  transitAspectMercuryMoonSextile,
  transitAspectMercuryMoonTrine,
} from './transit-aspect-to-natal/mercury-moon'
import {
  transitAspectMercuryVenusConjunction,
  transitAspectMercuryVenusOpposition,
  transitAspectMercuryVenusSquare,
  transitAspectMercuryVenusSextile,
  transitAspectMercuryVenusTrine,
} from './transit-aspect-to-natal/mercury-venus'
import {
  transitAspectMercuryMarsConjunction,
  transitAspectMercuryMarsOpposition,
  transitAspectMercuryMarsSquare,
  transitAspectMercuryMarsSextile,
  transitAspectMercuryMarsTrine,
} from './transit-aspect-to-natal/mercury-mars'
import {
  transitAspectVenusMoonConjunction,
  transitAspectVenusMoonOpposition,
  transitAspectVenusMoonSquare,
  transitAspectVenusMoonSextile,
  transitAspectVenusMoonTrine,
} from './transit-aspect-to-natal/venus-moon'

import {
  transitAspectMarsSunConjunction,
  transitAspectMarsSunOpposition,
  transitAspectMarsSunSquare,
  transitAspectMarsSunSextile,
  transitAspectMarsSunTrine,
} from './transit-aspect-to-natal/mars-sun'
import {
  transitAspectMarsMoonConjunction,
  transitAspectMarsMoonOpposition,
  transitAspectMarsMoonSquare,
  transitAspectMarsMoonSextile,
  transitAspectMarsMoonTrine,
} from './transit-aspect-to-natal/mars-moon'
import {
  transitAspectMarsMercuryConjunction,
  transitAspectMarsMercuryOpposition,
  transitAspectMarsMercurySquare,
  transitAspectMarsMercurySextile,
  transitAspectMarsMercuryTrine,
} from './transit-aspect-to-natal/mars-mercury'
import {
  transitAspectMarsVenusConjunction,
  transitAspectMarsVenusOpposition,
  transitAspectMarsVenusSquare,
  transitAspectMarsVenusSextile,
  transitAspectMarsVenusTrine,
} from './transit-aspect-to-natal/mars-venus'
import {
  transitAspectMarsAscConjunction,
  transitAspectMarsAscOpposition,
  transitAspectMarsAscSquare,
  transitAspectMarsAscSextile,
  transitAspectMarsAscTrine,
} from './transit-aspect-to-natal/mars-asc'
import {
  transitAspectMarsMcConjunction,
  transitAspectMarsMcOpposition,
  transitAspectMarsMcSquare,
  transitAspectMarsMcSextile,
  transitAspectMarsMcTrine,
} from './transit-aspect-to-natal/mars-mc'

import {
  mercuryRetrogradePreShadow,
  mercuryRetrogradeStationingRx,
  mercuryRetrogradeMidRx,
  mercuryRetrogradeStationingDirect,
  mercuryRetrogradePostShadow,
} from './mercury-retrograde/mercury-retrograde'

import {
  lunarEventNewMoonOnNatalSun,
  lunarEventFullMoonOnNatalSun,
  lunarEventNewMoonOnNatalMoon,
  lunarEventFullMoonOnNatalMoon,
  lunarEventNewMoonOnNatalMercury,
  lunarEventFullMoonOnNatalMercury,
  lunarEventNewMoonOnNatalVenus,
  lunarEventFullMoonOnNatalVenus,
  lunarEventNewMoonOnNatalMars,
  lunarEventFullMoonOnNatalMars,
} from './lunar-event-on-natal/lunar-event-on-natal'

import {
  mercuryInGemini,
  mercuryInVirgo,
  mercuryInAries,
  mercuryInTaurus,
  mercuryInCancer,
  mercuryInLeo,
  mercuryInLibra,
  mercuryInScorpio,
  mercuryInSagittarius,
  mercuryInCapricorn,
  mercuryInAquarius,
  mercuryInPisces,
} from './inner-planet-in-sign/mercury'
import {
  venusInTaurus,
  venusInLibra,
  venusInScorpio,
  venusInPisces,
  venusInAries,
  venusInGemini,
  venusInCancer,
  venusInLeo,
  venusInVirgo,
  venusInSagittarius,
  venusInCapricorn,
  venusInAquarius,
} from './inner-planet-in-sign/venus'
import {
  marsInAries,
  marsInLibra,
  marsInCapricorn,
  marsInTaurus,
  marsInGemini,
  marsInCancer,
  marsInLeo,
  marsInVirgo,
  marsInScorpio,
  marsInSagittarius,
  marsInAquarius,
  marsInPisces,
} from './inner-planet-in-sign/mars'

export const INSIGHT_TEMPLATES: readonly InsightTemplate[] = [
  seasonalSunAries,
  seasonalSunTaurus,
  seasonalSunGemini,
  seasonalSunCancer,
  seasonalSunLeo,
  seasonalSunVirgo,
  seasonalSunLibra,
  seasonalSunScorpio,
  seasonalSunSagittarius,
  seasonalSunCapricorn,
  seasonalSunAquarius,
  seasonalSunPisces,
  currentMoonMoodAries,
  currentMoonMoodTaurus,
  currentMoonMoodGemini,
  currentMoonMoodCancer,
  currentMoonMoodLeo,
  currentMoonMoodVirgo,
  currentMoonMoodLibra,
  currentMoonMoodScorpio,
  currentMoonMoodSagittarius,
  currentMoonMoodCapricorn,
  currentMoonMoodAquarius,
  currentMoonMoodPisces,
  transitAspectSunMoonConjunction,
  transitAspectSunMoonOpposition,
  transitAspectSunMoonSquare,
  transitAspectSunMoonSextile,
  transitAspectSunMoonTrine,
  transitAspectMoonSunConjunction,
  transitAspectMoonSunOpposition,
  transitAspectMoonSunSextile,
  transitAspectMoonSunTrine,
  transitAspectVenusMarsConjunction,
  transitAspectVenusMarsOpposition,
  transitAspectVenusMarsSquare,
  transitAspectVenusMarsSextile,
  transitAspectVenusMarsTrine,
  transitAspectSunVenusConjunction,
  transitAspectSunVenusOpposition,
  transitAspectSunVenusSquare,
  transitAspectSunVenusSextile,
  transitAspectSunVenusTrine,
  transitAspectVenusSunSextile,
  transitAspectVenusSunTrine,
  transitAspectMoonVenusSextile,
  transitAspectMoonVenusTrine,
  transitAspectSunMercuryConjunction,
  transitAspectSunMercuryOpposition,
  transitAspectSunMercurySquare,
  transitAspectSunMercurySextile,
  transitAspectSunMercuryTrine,
  transitAspectSunMarsConjunction,
  transitAspectSunMarsOpposition,
  transitAspectSunMarsSquare,
  transitAspectSunMarsSextile,
  transitAspectSunMarsTrine,
  transitAspectSunAscConjunction,
  transitAspectSunAscOpposition,
  transitAspectSunAscSquare,
  transitAspectSunAscSextile,
  transitAspectSunAscTrine,
  transitAspectSunMcConjunction,
  transitAspectSunMcOpposition,
  transitAspectSunMcSquare,
  transitAspectSunMcSextile,
  transitAspectSunMcTrine,
  transitAspectMoonSunSquare,
  transitAspectMoonVenusConjunction,
  transitAspectMoonVenusOpposition,
  transitAspectMoonVenusSquare,
  transitAspectMoonMercuryConjunction,
  transitAspectMoonMercuryOpposition,
  transitAspectMoonMercurySquare,
  transitAspectMoonMercurySextile,
  transitAspectMoonMercuryTrine,
  transitAspectMoonMarsConjunction,
  transitAspectMoonMarsOpposition,
  transitAspectMoonMarsSquare,
  transitAspectMoonMarsSextile,
  transitAspectMoonMarsTrine,
  transitAspectMoonAscConjunction,
  transitAspectMoonAscOpposition,
  transitAspectMoonAscSquare,
  transitAspectMoonAscSextile,
  transitAspectMoonAscTrine,
  transitAspectMercurySunConjunction,
  transitAspectMercurySunOpposition,
  transitAspectMercurySunSquare,
  transitAspectMercurySunSextile,
  transitAspectMercurySunTrine,
  transitAspectMercuryMoonConjunction,
  transitAspectMercuryMoonOpposition,
  transitAspectMercuryMoonSquare,
  transitAspectMercuryMoonSextile,
  transitAspectMercuryMoonTrine,
  transitAspectMercuryVenusConjunction,
  transitAspectMercuryVenusOpposition,
  transitAspectMercuryVenusSquare,
  transitAspectMercuryVenusSextile,
  transitAspectMercuryVenusTrine,
  transitAspectMercuryMarsConjunction,
  transitAspectMercuryMarsOpposition,
  transitAspectMercuryMarsSquare,
  transitAspectMercuryMarsSextile,
  transitAspectMercuryMarsTrine,
  transitAspectVenusSunConjunction,
  transitAspectVenusSunOpposition,
  transitAspectVenusSunSquare,
  transitAspectVenusMoonConjunction,
  transitAspectVenusMoonOpposition,
  transitAspectVenusMoonSquare,
  transitAspectVenusMoonSextile,
  transitAspectVenusMoonTrine,
  transitAspectMarsSunConjunction,
  transitAspectMarsSunOpposition,
  transitAspectMarsSunSquare,
  transitAspectMarsSunSextile,
  transitAspectMarsSunTrine,
  transitAspectMarsMoonConjunction,
  transitAspectMarsMoonOpposition,
  transitAspectMarsMoonSquare,
  transitAspectMarsMoonSextile,
  transitAspectMarsMoonTrine,
  transitAspectMarsMercuryConjunction,
  transitAspectMarsMercuryOpposition,
  transitAspectMarsMercurySquare,
  transitAspectMarsMercurySextile,
  transitAspectMarsMercuryTrine,
  transitAspectMarsVenusConjunction,
  transitAspectMarsVenusOpposition,
  transitAspectMarsVenusSquare,
  transitAspectMarsVenusSextile,
  transitAspectMarsVenusTrine,
  transitAspectMarsAscConjunction,
  transitAspectMarsAscOpposition,
  transitAspectMarsAscSquare,
  transitAspectMarsAscSextile,
  transitAspectMarsAscTrine,
  transitAspectMarsMcConjunction,
  transitAspectMarsMcOpposition,
  transitAspectMarsMcSquare,
  transitAspectMarsMcSextile,
  transitAspectMarsMcTrine,
  mercuryRetrogradePreShadow,
  mercuryRetrogradeStationingRx,
  mercuryRetrogradeMidRx,
  mercuryRetrogradeStationingDirect,
  mercuryRetrogradePostShadow,
  lunarEventNewMoonOnNatalSun,
  lunarEventFullMoonOnNatalSun,
  lunarEventNewMoonOnNatalMoon,
  lunarEventFullMoonOnNatalMoon,
  lunarEventNewMoonOnNatalMercury,
  lunarEventFullMoonOnNatalMercury,
  lunarEventNewMoonOnNatalVenus,
  lunarEventFullMoonOnNatalVenus,
  lunarEventNewMoonOnNatalMars,
  lunarEventFullMoonOnNatalMars,
  mercuryInGemini,
  mercuryInVirgo,
  venusInTaurus,
  venusInLibra,
  venusInScorpio,
  venusInPisces,
  marsInAries,
  marsInLibra,
  marsInCapricorn,
  mercuryInAries,
  mercuryInTaurus,
  mercuryInCancer,
  mercuryInLeo,
  mercuryInLibra,
  mercuryInScorpio,
  mercuryInSagittarius,
  mercuryInCapricorn,
  mercuryInAquarius,
  mercuryInPisces,
  venusInAries,
  venusInGemini,
  venusInCancer,
  venusInLeo,
  venusInVirgo,
  venusInSagittarius,
  venusInCapricorn,
  venusInAquarius,
  marsInTaurus,
  marsInGemini,
  marsInCancer,
  marsInLeo,
  marsInVirgo,
  marsInScorpio,
  marsInSagittarius,
  marsInAquarius,
  marsInPisces,
] as const
