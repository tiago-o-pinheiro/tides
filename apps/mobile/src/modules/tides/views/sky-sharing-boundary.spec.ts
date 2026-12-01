import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const tides = fileURLToPath(new URL('..', import.meta.url).href)
const source = (relative: string) => readFileSync(join(tides, relative), 'utf8')
const sourcesUnder = (directory: string): string[] => readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
  const path = join(directory, entry.name)
  return entry.isDirectory() ? sourcesUnder(path) : /\.tsx?$/.test(entry.name) && !entry.name.includes('.spec.') && !entry.name.includes('mocks') ? [path] : []
})

describe('[I.2] the on-device sky sharing boundary', () => {
  it('keeps the share affordance inside the opened horoscope, after the reading', () => {
    expect(source('views/Sky.view.tsx')).not.toContain('HoroscopeShareTrigger')
    expect(source('echoes/top-slot/reading-voice/reading-voice.tsx')).not.toContain('HoroscopeShareTrigger')
    const modal = source('echoes/top-slot/weekly-reading/reading-modal/reading-modal.tsx')
    expect(modal).not.toContain('useShareMountAfterRise')
    expect(modal).not.toContain('setTimeout')
    expect(modal).toContain('afterBody={afterBody}')
    expect(modal).toContain("firstParagraph={paragraphs[0] ?? ''}")
  })
  it('adds no network transfer or share telemetry to the existing capture and share path', () => {
    const files = sourcesUnder(join(tides, 'components/horoscope-share-card'))
    expect(files.length).toBeGreaterThan(0)
    for (const file of files) {
      const text = readFileSync(file, 'utf8')
      expect(text).not.toMatch(/\bfetch\s*\(|\bXMLHttpRequest\b|\bFormData\b|\bapiClient\b|\bSentry\b|\b(trackEvent|captureEvent|captureMessage|captureException)\s*\(/)
    }
    expect(source('components/horoscope-share-card/share-file.ts')).toContain('Sharing.shareAsync')
    expect(source('components/horoscope-share-card/horoscope-share-canvas.tsx')).toContain('captureRef')
  })
})
