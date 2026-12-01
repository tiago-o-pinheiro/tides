import { describe, expect, it } from 'vitest'
import {
  alsoInTheAirLine,
  intensityLabel,
  momentLine,
  moonPhasePhrase,
  patternLine,
  sinceLastLine,
  skyLine,
  windWords,
  wordLine,
  type MomentForPrompt,
  type WeatherForPrompt,
} from './daily-prompt-lines'

const RAIN: WeatherForPrompt = { temperatureC: 14.2, weatherCode: 61, cloudCoverPct: 90, precipitationMm: 1.2 }
const NO_EXTRAS = { apparentTemperatureC: null, windSpeedMs: null, pressureDeltaHpa: null }
const kmh = (value: number): number => value / 3.6

describe('[intensityLabel]', () => {
  it.each([
    [1, 'felt barely (1 of 5)'],
    [2, 'felt a little (2 of 5)'],
    [3, 'felt somewhat (3 of 5)'],
    [4, 'felt a lot (4 of 5)'],
    [5, 'felt very much (5 of 5)'],
  ])('Given intensity %i, should render the degree "%s", never a mood adjective', (intensity, label) => {
    expect(intensityLabel(intensity)).toBe(label)
  })

  it('Given the five degrees, should never carry the retired mood adjectives', () => {
    for (const intensity of [1, 2, 3, 4, 5]) {
      expect(intensityLabel(intensity)).not.toMatch(/calm|steady|restless|heavy|turbulent/)
    }
  })

  it('Given an out-of-range value, should still render a degree with the number and no adjective', () => {
    expect(intensityLabel(9)).toBe('felt (9 of 5)')
  })

  it('Given the word line, should carry the word and the degree together', () => {
    expect(wordLine('grateful', 4)).toBe('Word they chose: "grateful" — felt a lot (4 of 5)')
  })

  it('Given an entry kept with no mood, should carry no word line rather than an empty word with a placeholder degree', () => {
    expect(wordLine('', 3)).toBeNull()
    expect(wordLine('   ', 3)).toBeNull()
  })
})

describe('[moonPhasePhrase]', () => {
  it.each([
    ['waningCrescent', 'waning crescent moon'],
    ['waning-crescent', 'waning crescent moon'],
    ['waxingGibbous', 'waxing gibbous moon'],
    ['firstQuarter', 'first quarter moon'],
    ['thirdQuarter', 'last quarter moon'],
    ['new', 'new moon'],
    ['full', 'full moon'],
  ])('Given stored phase %s, should render "%s" in English', (phase, phrase) => {
    expect(moonPhasePhrase(phase, 'en')).toBe(phrase)
  })

  it('Given the third quarter, should render "cuarto menguante" / "quarto minguante", never a calque of "last quarter"', () => {
    expect(moonPhasePhrase('thirdQuarter', 'es')).toBe('cuarto menguante')
    expect(moonPhasePhrase('thirdQuarter', 'pt-br')).toBe('quarto minguante')
    expect(moonPhasePhrase('firstQuarter', 'es')).toBe('cuarto creciente')
    expect(moonPhasePhrase('waningCrescent', 'pt-br')).toBe('lua minguante')
  })

  it('Given no phase or an unknown one, should return null', () => {
    expect(moonPhasePhrase(undefined, 'en')).toBeNull()
    expect(moonPhasePhrase('blue', 'en')).toBeNull()
  })
})

const moment = (overrides: Partial<MomentForPrompt> = {}): MomentForPrompt => ({
  weekday: 'Sunday',
  partOfDay: 'evening',
  localTime: '19:40',
  minutesFromSunrise: 760,
  minutesFromSunset: 38,
  ...overrides,
})

describe('[momentLine]', () => {
  it('Given weekday, local time and a sunset relation under an hour, should render it in words', () => {
    expect(momentLine(moment(), 'en')).toBe('Moment: Sunday evening, 19:40 local, just after sunset')
  })

  it('Given es and pt-br, should render weekday, part of day and the sun relation in the locale', () => {
    expect(momentLine(moment(), 'es')).toBe('Moment: domingo al anochecer, 19:40 hora local, justo después del atardecer')
    expect(momentLine(moment(), 'pt-br')).toBe('Moment: domingo ao anoitecer, 19:40 hora local, logo depois do pôr do sol')
  })

  it('Given no timezone (no weekday, no local time), should still render the part of day and the sun', () => {
    expect(momentLine(moment({ weekday: null, localTime: null }), 'en')).toBe('Moment: Evening, just after sunset')
    expect(momentLine(moment({ weekday: null, localTime: null }), 'es')).toBe('Moment: Al anochecer, justo después del atardecer')
  })

  it('Given a weekday from the local day key but no local time, should render weekday and part of day only', () => {
    expect(momentLine(moment({ localTime: null, minutesFromSunset: null, minutesFromSunrise: null }), 'en')).toBe(
      'Moment: Sunday evening',
    )
  })

  it('Given an hour or more before sunset, should render hours', () => {
    expect(momentLine(moment({ partOfDay: 'afternoon', minutesFromSunset: -125 }), 'en')).toBe(
      'Moment: Sunday afternoon, 19:40 local, 2 h before sunset',
    )
    expect(momentLine(moment({ partOfDay: 'afternoon', minutesFromSunset: -125 }), 'pt-br')).toContain('2 h antes do pôr do sol')
  })

  it('Given 59 minutes, should use words; at 60 minutes, hours', () => {
    expect(momentLine(moment({ minutesFromSunset: 59 }), 'en')).toContain('just after sunset')
    expect(momentLine(moment({ minutesFromSunset: 60 }), 'en')).toContain('1 h after sunset')
    expect(momentLine(moment({ minutesFromSunset: -59 }), 'en')).toContain('shortly before sunset')
    expect(momentLine(moment({ minutesFromSunset: -60 }), 'en')).toContain('1 h before sunset')
  })

  it('Given a capture before sunrise, should relate to sunrise rather than sunset', () => {
    expect(momentLine(moment({ partOfDay: 'night', minutesFromSunrise: -200, minutesFromSunset: -900 }), 'en')).toBe(
      'Moment: Sunday night, 19:40 local, 3 h before sunrise',
    )
    expect(momentLine(moment({ partOfDay: 'night', minutesFromSunrise: -30, minutesFromSunset: -900 }), 'es')).toContain(
      'poco antes del amanecer',
    )
  })

  it('Given a sunrise but no sunset, should relate to sunrise', () => {
    expect(momentLine(moment({ partOfDay: 'morning', minutesFromSunrise: 40, minutesFromSunset: null }), 'en')).toContain(
      'just after sunrise',
    )
    expect(momentLine(moment({ partOfDay: 'morning', minutesFromSunrise: 150, minutesFromSunset: null }), 'en')).toContain(
      '3 h after sunrise',
    )
  })

  it('Given no moment, should render nothing', () => {
    expect(momentLine(null, 'en')).toBeNull()
    expect(momentLine(undefined, 'en')).toBeNull()
  })
})

describe('[windWords]', () => {
  it('Given 19 km/h, should say nothing; 20 km/h breezy; 38 km/h breezy; 39 km/h windy', () => {
    expect(windWords(kmh(19), 'en')).toBeNull()
    expect(windWords(kmh(20), 'en')).toBe('breezy')
    expect(windWords(kmh(38), 'en')).toBe('breezy')
    expect(windWords(kmh(39), 'en')).toBe('windy')
  })

  it('Given es and pt-br, should render the locale words', () => {
    expect(windWords(kmh(25), 'es')).toBe('con brisa')
    expect(windWords(kmh(45), 'es')).toBe('ventoso')
    expect(windWords(kmh(25), 'pt-br')).toBe('com brisa')
    expect(windWords(kmh(45), 'pt-br')).toBe('ventoso')
  })

  it('Given no wind reading, should say nothing', () => {
    expect(windWords(null, 'en')).toBeNull()
    expect(windWords(undefined, 'en')).toBeNull()
  })
})

describe('[skyLine]', () => {
  it('Given rain, temperature and a moon, should render words and no WMO number', () => {
    expect(skyLine(RAIN, NO_EXTRAS, { phase: 'waningCrescent' }, 'en')).toBe(
      'Sky: light rain, 14°C, waning crescent moon',
    )
  })

  it('Given es and pt-br, should render the condition and the moon in the locale', () => {
    expect(skyLine(RAIN, NO_EXTRAS, { phase: 'waningCrescent' }, 'es')).toBe('Sky: lluvia ligera, 14°C, luna menguante')
    expect(skyLine(RAIN, NO_EXTRAS, { phase: 'thirdQuarter' }, 'pt-br')).toBe('Sky: chuva fraca, 14°C, quarto minguante')
  })

  it('Given a feels-like exactly 3°C away, should render it as a whole figure; at 2.9°C it should not', () => {
    expect(skyLine(RAIN, { ...NO_EXTRAS, apparentTemperatureC: 11.2 }, null, 'en')).toContain('14°C (feels like 11°C)')
    expect(skyLine(RAIN, { ...NO_EXTRAS, apparentTemperatureC: 11.2 }, null, 'es')).toContain('14°C (sensación de 11°C)')
    expect(skyLine(RAIN, { ...NO_EXTRAS, apparentTemperatureC: 11.3 }, null, 'en')).not.toContain('feels like')
  })

  it('Given wind, should render words and never a km/h figure', () => {
    const breezy = skyLine(RAIN, { ...NO_EXTRAS, windSpeedMs: kmh(30) }, null, 'en')
    const windy = skyLine(RAIN, { ...NO_EXTRAS, windSpeedMs: kmh(50) }, null, 'en')
    expect(breezy).toBe('Sky: light rain, 14°C, breezy')
    expect(windy).toBe('Sky: light rain, 14°C, windy')
    expect(skyLine(RAIN, { ...NO_EXTRAS, windSpeedMs: kmh(19) }, null, 'en')).toBe('Sky: light rain, 14°C')
    expect(breezy).not.toMatch(/km\/h/)
  })

  it('Given a pressure delta of exactly ±4 hPa, should render the turn in words; at ±3.9 it should not', () => {
    expect(skyLine(RAIN, { ...NO_EXTRAS, pressureDeltaHpa: -4 }, null, 'en')).toContain('pressure falling')
    expect(skyLine(RAIN, { ...NO_EXTRAS, pressureDeltaHpa: 4 }, null, 'pt-br')).toContain('pressão subindo')
    expect(skyLine(RAIN, { ...NO_EXTRAS, pressureDeltaHpa: -3.9 }, null, 'en')).not.toContain('pressure')
    expect(skyLine(RAIN, { ...NO_EXTRAS, pressureDeltaHpa: 3.9 }, null, 'en')).not.toContain('pressure')
  })

  it('Given no weather but a moon, should render the moon alone', () => {
    expect(skyLine(null, null, { phase: 'full', illumination: 1 }, 'en')).toBe('Sky: full moon')
    expect(skyLine(null, null, { phase: 'full', illumination: 1 }, 'es')).toBe('Sky: luna llena')
  })

  it('Given neither weather nor moon, should render nothing', () => {
    expect(skyLine(null, null, null, 'en')).toBeNull()
  })

  it('Given weather with no decodable condition, should still render the temperature', () => {
    expect(skyLine({ ...RAIN, weatherCode: null }, null, null, 'en')).toBe('Sky: 14°C')
  })
})

describe('[sinceLastLine]', () => {
  it('Given all three clauses, should render them now-then, in words, in order', () => {
    expect(
      sinceLastLine(
        {
          daysAgo: 9,
          temperatureDeltaC: -6.2,
          conditionChange: { from: 'clear', to: 'rain' },
          sunsetDrift: { minutes: -20, daysAgo: 12 },
        },
        'en',
      ),
    ).toBe(
      'Since their last entry (9 days ago): 6 °C colder than last time, now rain, clear last time, sunset a little earlier than two weeks ago',
    )
  })

  it('Given es and pt-br, should render every clause in the locale', () => {
    const sinceLast = {
      daysAgo: 3,
      temperatureDeltaC: 5,
      conditionChange: { from: 'clear' as const, to: 'cloud' as const },
      sunsetDrift: null,
    }
    expect(sinceLastLine(sinceLast, 'es')).toBe(
      'Since their last entry (hace 3 días): 5 °C más cálido que la última vez, ahora nublado, despejado la última vez',
    )
    expect(sinceLastLine(sinceLast, 'pt-br')).toBe(
      'Since their last entry (há 3 dias): 5 °C mais quente do que da última vez, agora nublado, céu limpo da última vez',
    )
  })

  it('Given a sunset drift of 25 min, should say "a little"; at 26 min, "noticeably"; never a minute figure', () => {
    const base = { daysAgo: 2, temperatureDeltaC: null, conditionChange: null }
    const little = sinceLastLine({ ...base, sunsetDrift: { minutes: -25, daysAgo: 14 } }, 'en')
    const noticeable = sinceLastLine({ ...base, sunsetDrift: { minutes: -26, daysAgo: 14 } }, 'en')
    expect(little).toBe('Since their last entry (2 days ago): sunset a little earlier than two weeks ago')
    expect(noticeable).toBe('Since their last entry (2 days ago): sunset noticeably earlier than two weeks ago')
    expect(sinceLastLine({ ...base, sunsetDrift: { minutes: 30, daysAgo: 20 } }, 'en')).toContain(
      'sunset noticeably later than three weeks ago',
    )
    expect(sinceLastLine({ ...base, sunsetDrift: { minutes: 12, daysAgo: 28 } }, 'es')).toContain(
      'atardecer un poco más tarde que hace un mes',
    )
    expect(little).not.toMatch(/\d+ min/)
  })

  it('Given one day, should say "1 day ago"', () => {
    expect(sinceLastLine({ daysAgo: 1, temperatureDeltaC: 5, conditionChange: null, sunsetDrift: null }, 'en')).toBe(
      'Since their last entry (1 day ago): 5 °C warmer than last time',
    )
  })

  it('Given no clauses, should render nothing rather than an empty line', () => {
    expect(sinceLastLine({ daysAgo: 3, temperatureDeltaC: null, conditionChange: null, sunsetDrift: null }, 'en')).toBeNull()
    expect(sinceLastLine(null, 'en')).toBeNull()
  })
})

describe('[patternLine]', () => {
  it('Given all three clauses, should render at most three, separated by middle dots', () => {
    const line = patternLine(
      {
        sameWord: { daysAgo: 9, alsoPartOfDay: 'evening', alsoCondition: 'rain' },
        intensityTrend: 'more',
        monthKeyword: { ordinal: 3, keyword: 'sleep' },
      },
      'en',
    )

    expect(line).toBe(
      'Their own recent pattern: last chose this word 9 days ago, also an evening, also rain · the last three entries were felt more strongly than this one · third entry this month about sleep',
    )
    expect(line?.split(' · ')).toHaveLength(3)
  })

  it('Given es and pt-br, should render the clauses in the locale', () => {
    const pattern = {
      sameWord: { daysAgo: 9, alsoPartOfDay: 'evening' as const, alsoCondition: 'rain' as const },
      intensityTrend: 'less' as const,
      monthKeyword: { ordinal: 4, keyword: 'work' },
    }
    expect(patternLine(pattern, 'es')).toBe(
      'Their own recent pattern: la última vez que eligió esta palabra fue hace 9 días, también al anochecer, también con lluvia · las tres últimas entradas se sintieron con menos fuerza que esta · cuarta entrada este mes sobre work',
    )
    expect(patternLine(pattern, 'pt-br')).toBe(
      'Their own recent pattern: a última vez que escolheu esta palavra foi há 9 dias, também ao anoitecer, também com chuva · as três últimas entradas foram sentidas com menos força do que esta · quarta entrada este mês sobre work',
    )
  })

  it('Given a same-word match with no extras, should render the plain fact', () => {
    expect(
      patternLine({ sameWord: { daysAgo: 1, alsoPartOfDay: null, alsoCondition: null }, intensityTrend: null, monthKeyword: null }, 'en'),
    ).toBe('Their own recent pattern: last chose this word 1 day ago')
  })

  it('Given a morning match, should use the right article', () => {
    expect(
      patternLine({ sameWord: { daysAgo: 4, alsoPartOfDay: 'morning', alsoCondition: null }, intensityTrend: null, monthKeyword: null }, 'en'),
    ).toContain('also a morning')
  })

  it('Given an ordinal beyond the word table, should fall back to a numeral form', () => {
    expect(patternLine({ sameWord: null, intensityTrend: null, monthKeyword: { ordinal: 9, keyword: 'work' } }, 'en')).toContain('9th entry')
    expect(patternLine({ sameWord: null, intensityTrend: null, monthKeyword: { ordinal: 9, keyword: 'work' } }, 'es')).toContain('9ª entrada')
  })

  it('Given any pattern, should never carry streak, consecutive-day or missing-day language', () => {
    const line = patternLine(
      {
        sameWord: { daysAgo: 1, alsoPartOfDay: 'night', alsoCondition: 'snow' },
        intensityTrend: 'more',
        monthKeyword: { ordinal: 5, keyword: 'sleep' },
      },
      'en',
    )
    expect(line).not.toMatch(/in a row|consecutive|streak|haven't|missed|skipped/i)
  })

  it('Given no clauses, should render nothing', () => {
    expect(patternLine({ sameWord: null, intensityTrend: null, monthKeyword: null }, 'en')).toBeNull()
    expect(patternLine(null, 'en')).toBeNull()
  })
})

describe('[alsoInTheAirLine]', () => {
  it('Given the full token set, should render the line (kept for the mindset tokens and a possible return to daily)', () => {
    expect(
      alsoInTheAirLine({ lifeArea: 'home and family', signTheme: 'tending', phaseTone: 'releasing' }),
    ).toBe('Also in the air today: releasing, around home and family, a quality of tending')
  })

  it('Given no tokens, should render nothing', () => {
    expect(alsoInTheAirLine(null)).toBeNull()
    expect(alsoInTheAirLine({ lifeArea: null, signTheme: null, phaseTone: null })).toBeNull()
  })
})
