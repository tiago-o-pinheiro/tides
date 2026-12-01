import { execSync } from 'node:child_process'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import type { FastifyBaseLogger } from 'fastify'
import type { Prisma } from '@prisma/client'
import { createSeededRng, dayKeyToEpochDay, epochDayToDayKey, type SeededRng } from '@tides/patterns'
import type { SupportedLocale } from '@tides/translations'
import { prisma } from '../services/db/prisma'
import { moodWordForSlot, pickMoodSlot, type MoodSlot } from './seed-mood-slot'

const SYNODIC_DAYS = 29.530589
const TWO_PI = Math.PI * 2
const EPOCH_NEW_MOON = 19000
const WEATHER_CODES = [0, 1, 2, 3, 45, 51, 61, 80]
const PHASE_NAMES = [
  'new',
  'waxingCrescent',
  'firstQuarter',
  'waxingGibbous',
  'full',
  'waningGibbous',
  'thirdQuarter',
  'waningCrescent',
]

export const refuseUnlessLocal = (label: string): void => {
  if (process.env.NODE_ENV === 'production') {
    console.error(`[${label}] refusing to run: NODE_ENV=production`)
    process.exit(1)
  }
  const raw = process.env.DATABASE_URL ?? ''
  let host = ''
  try {
    host = new URL(raw).hostname
  } catch {
    host = ''
  }
  const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', 'postgres'])
  if (!LOCAL_HOSTS.has(host)) {
    console.error(`[${label}] refusing to run: DATABASE_URL host "${host}" does not look local`)
    process.exit(1)
  }
}

export const ensureMigrationsApplied = (label: string): void => {
  const scriptDir = path.dirname(fileURLToPath(import.meta.url))
  const serverDir = path.resolve(scriptDir, '..', '..')
  try {
    execSync('bunx prisma migrate deploy', { cwd: serverDir, stdio: 'inherit' })
  } catch (error) {
    console.warn(
      `[${label}] \`prisma migrate deploy\` failed — continuing on the assumption ` +
        'migrations are already applied (e.g. by the docker-compose server entrypoint). ' +
        'If assertions fail below with a schema error, run migrations manually first.',
      error,
    )
  }
}

export const gaussian = (rng: SeededRng): number => {
  let u = 0
  let v = 0
  while (u === 0) u = rng.next()
  while (v === 0) v = rng.next()
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(TWO_PI * v)
}

const randRange = (rng: SeededRng, lo: number, hi: number): number => lo + rng.next() * (hi - lo)
const round1 = (v: number): number => Math.round(v * 10) / 10
const clamp = (v: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, v))
const toIntensity = (score: number): number => Math.round(clamp(3 + score, 1, 5))

export const TODAY_EPOCH = dayKeyToEpochDay(new Date().toISOString().slice(0, 10))

const moonAngleForEpoch = (epochDay: number): number => {
  const age = (((epochDay - EPOCH_NEW_MOON) % SYNODIC_DAYS) + SYNODIC_DAYS) % SYNODIC_DAYS
  return (age / SYNODIC_DAYS) * TWO_PI
}

export const moonPhaseSnapshotForEpoch = (epochDay: number): Prisma.InputJsonValue => {
  const age = (((epochDay - EPOCH_NEW_MOON) % SYNODIC_DAYS) + SYNODIC_DAYS) % SYNODIC_DAYS
  const frac = age / SYNODIC_DAYS
  const illumination = (1 - Math.cos(TWO_PI * frac)) / 2
  const phaseIdx = Math.floor(((frac + 1 / 16) % 1) * 8)
  return { phase: PHASE_NAMES[phaseIdx] ?? 'new', illumination, age }
}

export interface FixtureWeather {
  temperatureC: number
  apparentTemperatureC: number
  pressureHpa: number
  humidityPct: number
  cloudCoverPct: number
  windSpeedMs: number
  uvIndexMax: number
  precipitationMm: number
  weatherCode: number
  isDay: boolean
}

export const randomWeather = (rng: SeededRng): FixtureWeather => ({
  temperatureC: round1(randRange(rng, 4, 32)),
  apparentTemperatureC: round1(randRange(rng, 4, 32)),
  pressureHpa: round1(randRange(rng, 995, 1030)),
  humidityPct: Math.round(randRange(rng, 35, 95)),
  cloudCoverPct: Math.round(randRange(rng, 0, 100)),
  windSpeedMs: round1(randRange(rng, 0.5, 9)),
  uvIndexMax: round1(randRange(rng, 0, 9)),
  precipitationMm: rng.next() > 0.7 ? round1(randRange(rng, 0, 8)) : 0,
  weatherCode: WEATHER_CODES[Math.floor(rng.next() * WEATHER_CODES.length)]!,
  isDay: rng.next() > 0.4,
})

export interface DayFixture {
  localDayKey: string
  intensity: number
  moodSlot: MoodSlot
  weather: FixtureWeather
}

type DayShape = Omit<DayFixture, 'moodSlot'>

// The slot draws from its own stream so that giving these fixtures a valence
// cannot shift the intensity and weather sequences the cohorts are tuned around.
const forEachDay = (
  n: number,
  seed: string,
  fn: (offset: number, epochDay: number) => DayShape,
): DayFixture[] => {
  const slotRng = createSeededRng(`${seed}:mood-slot`)
  const days: DayFixture[] = []
  for (let offset = n - 1; offset >= 0; offset--) {
    days.push({ ...fn(offset, TODAY_EPOCH - offset), moodSlot: pickMoodSlot(slotRng) })
  }
  return days
}

export const buildCloudFreeDays = (n: number, seed: string): DayFixture[] => {
  const rng = createSeededRng(seed)
  return forEachDay(n, seed, (_offset, epochDay) => {
    const weather = randomWeather(rng)
    const z = (weather.cloudCoverPct - 50) / 28.9
    const score = z * 0.85 + gaussian(rng) * 1.0
    return { localDayKey: epochDayToDayKey(epochDay), intensity: toIntensity(score), weather }
  })
}

export const buildPressureFallPremiumDays = (n: number, seed: string): DayFixture[] => {
  const rng = createSeededRng(seed)
  const PERIOD = 5.3
  const AMPLITUDE = 9
  const level = new Map<number, number>()
  return forEachDay(n, seed, (offset, epochDay) => {
    const t = n - 1 - offset
    const base = round1(1013 + AMPLITUDE * Math.sin((TWO_PI * t) / PERIOD) + gaussian(rng) * 1.2)
    level.set(t, base)
    const prevBase = t > 0 ? level.get(t - 1)! : base
    const fall = prevBase - base
    const z = fall / (AMPLITUDE * (TWO_PI / PERIOD))
    const score = z * 0.9 + gaussian(rng) * 1.0
    const weather = randomWeather(rng)
    weather.pressureHpa = base
    return { localDayKey: epochDayToDayKey(epochDay), intensity: toIntensity(score), weather }
  })
}

export const buildNoiseDays = (n: number, seed: string): DayFixture[] => {
  const rng = createSeededRng(seed)
  return forEachDay(n, seed, (_offset, epochDay) => ({
    localDayKey: epochDayToDayKey(epochDay),
    intensity: toIntensity(gaussian(rng) * 1.4),
    weather: randomWeather(rng),
  }))
}

export const buildLunarStrongPremiumDays = (n: number, seed: string): DayFixture[] => {
  const rng = createSeededRng(seed)
  const AMPLITUDE = 1.6
  return forEachDay(n, seed, (_offset, epochDay) => {
    const angle = moonAngleForEpoch(epochDay)
    const signal = AMPLITUDE * Math.cos(angle - Math.PI)
    const score = signal * 0.7 + gaussian(rng) * 1.0
    return { localDayKey: epochDayToDayKey(epochDay), intensity: toIntensity(score), weather: randomWeather(rng) }
  })
}

export const seedDays = async (
  userId: string,
  days: DayFixture[],
  locale: SupportedLocale = 'en',
): Promise<void> => {
  for (const day of days) {
    const capturedAt = new Date(`${day.localDayKey}T12:00:00.000Z`)
    await prisma.moodEntry.create({
      data: {
        userId,
        intensity: day.intensity,
        moodSlot: day.moodSlot,
        descriptor: moodWordForSlot(locale, day.moodSlot),
        reflection: 'seeded pattern fixture entry',
        capturedAt,
        createdAt: capturedAt,
        localDayKey: day.localDayKey,
        moonPhase: moonPhaseSnapshotForEpoch(dayKeyToEpochDay(day.localDayKey)),
        weatherSnapshot: {
          create: {
            temperatureC: day.weather.temperatureC,
            apparentTemperatureC: day.weather.apparentTemperatureC,
            pressureHpa: day.weather.pressureHpa,
            humidityPct: day.weather.humidityPct,
            cloudCoverPct: day.weather.cloudCoverPct,
            windSpeedMs: day.weather.windSpeedMs,
            uvIndexMax: day.weather.uvIndexMax,
            precipitationMm: day.weather.precipitationMm,
            weatherCode: day.weather.weatherCode,
            isDay: day.weather.isDay,
            isReplayFetched: false,
            // assemblePatternInput drops any snapshot that is not live-anchored,
            // so a seeded row without this never reaches the statistics at all.
            isLiveAnchored: true,
            createdAt: capturedAt,
          },
        },
      },
    })
  }
}

// Test-only boundary: DispatchPatternIfDueUseCase only calls `.info`/`.error`
// on the injected logger; a full FastifyBaseLogger stub is unnecessary here.
export const logStub = {
  info: (...args: unknown[]) => console.log('  [dispatch:info]', ...args),
  error: (...args: unknown[]) => console.error('  [dispatch:error]', ...args),
} as unknown as FastifyBaseLogger
