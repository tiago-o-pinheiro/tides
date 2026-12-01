import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it, vi } from 'vitest'
import type { HoroscopeShareCanvasProps } from './horoscope-share-canvas'

vi.mock('react-native', async () => (await import('./share-canvas-mocks')).reactNativeMock())
vi.mock('react-native-reanimated', async () => (await import('./share-canvas-mocks')).reanimatedMock())

const FOLDER = __dirname

const sourceFilesIn = (directory: string): string[] =>
  readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name)
    if (entry.isDirectory()) return sourceFilesIn(path)
    const isSource = /\.tsx?$/.test(entry.name) && !/\.spec\.tsx?$/.test(entry.name)
    return isSource ? [path] : []
  })

const SOURCES = sourceFilesIn(FOLDER).map((path) => ({
  path,
  text: readFileSync(path, 'utf8'),
}))

const importedModules = (text: string): string[] =>
  [...text.matchAll(/from\s+'([^']+)'/g)].map((match) => match[1] ?? '')

const FORBIDDEN_MODULES = [/sentry/i, /analytics/i, /telemetry/i, /http-client/, /react-query/]
const FORBIDDEN_CALLS = [/\bfetch\s*\(/, /XMLHttpRequest/, /uploadAsync/, /createUploadTask/, /sendBeacon/]

describe('[share card is sky only] AC-13', () => {
  it('Given the share-card folder, should find the modules it scans', () => {
    expect(SOURCES.length).toBeGreaterThan(10)
  })

  it('Given every module in the folder, should import no analytics, Sentry, telemetry or http client', () => {
    const offenders = SOURCES.flatMap(({ path, text }) =>
      importedModules(text)
        .filter((module) => FORBIDDEN_MODULES.some((pattern) => pattern.test(module)))
        .map((module) => `${path}: ${module}`),
    )

    expect(offenders).toEqual([])
  })

  it('Given every module in the folder, should never call fetch or upload anything', () => {
    const offenders = SOURCES.flatMap(({ path, text }) =>
      FORBIDDEN_CALLS.filter((pattern) => pattern.test(text)).map(
        (pattern) => `${path}: ${String(pattern)}`,
      ),
    )

    expect(offenders).toEqual([])
  })
})

describe('[share card is sky only] AC-11', () => {
  it('Given the canvas props, should carry only the week range, title, first paragraph, art key and the settle callback', () => {
    const propKeys: Record<keyof HoroscopeShareCanvasProps, true> = {
      weekRange: true,
      title: true,
      firstParagraph: true,
      artKey: true,
      onSettleChange: true,
    }

    expect(Object.keys(propKeys).sort()).toEqual([
      'artKey',
      'firstParagraph',
      'onSettleChange',
      'title',
      'weekRange',
    ])
  })

  it('Given the canvas, should read no user, birth data, mood or entry module', () => {
    const canvas = SOURCES.filter(({ path }) => /horoscope-share-(canvas|trigger)\.tsx$/.test(path))
    const offenders = canvas.flatMap(({ path, text }) =>
      importedModules(text)
        .filter((module) => /(^|\/)(user|birth|mood|entry|entries|natal|session)/i.test(module))
        .map((module) => `${path}: ${module}`),
    )

    expect(canvas).toHaveLength(2)
    expect(offenders).toEqual([])
  })
})
