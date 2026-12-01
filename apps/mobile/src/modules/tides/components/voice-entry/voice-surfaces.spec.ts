import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const COMPONENTS_ROOT = new URL('../', import.meta.url).pathname

const sourceFilesUnder = (directory: string): string[] =>
  readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name)
    if (entry.isDirectory()) return sourceFilesUnder(path)
    if (entry.name.includes('.spec.')) return []
    return entry.name.endsWith('.ts') || entry.name.endsWith('.tsx') ? [path] : []
  })

const VOICE_REFERENCES = [/voice-entry/, /modules\/voice/, /['"]\.\.\/(\.\.\/)*voice['"]/, /InputModeControl/, /VoiceOrb/, /VoicePanel/, /useVoiceEntry/]

const referencesVoice = (directory: string): string[] =>
  sourceFilesUnder(directory).filter((file) => {
    const source = readFileSync(file, 'utf-8')
    return VOICE_REFERENCES.some((pattern) => pattern.test(source))
  })

describe('[voice entry] where Speak is allowed', () => {
  it('Given the dream composer, should hold no voice code, because dreams have no AI, no screening and no AI copy', () => {
    expect(referencesVoice(join(COMPONENTS_ROOT, 'dream-composer'))).toEqual([])
  })

  it('Given the dream page, should hold no voice code', () => {
    expect(referencesVoice(join(COMPONENTS_ROOT, 'dream-page'))).toEqual([])
  })

  it('Given the reply face, should hold no voice code', () => {
    expect(referencesVoice(join(COMPONENTS_ROOT, 'entry-flow', 'reply-face'))).toEqual([])
  })

  it('Given the day-entry composer, should be the one place that mounts the control and the panel', () => {
    const users = referencesVoice(COMPONENTS_ROOT).map((file) => file.slice(COMPONENTS_ROOT.length))

    expect(users.filter((file) => !file.startsWith('voice-entry/'))).toEqual([
      'entry-flow/compose-flow/compose-flow.tsx',
    ])
  })

  it('Given the dream translations, should not mention voice', () => {
    const dreamComposer = sourceFilesUnder(join(COMPONENTS_ROOT, 'dream-composer')).map((file) => readFileSync(file, 'utf-8')).join('\n')
    expect(dreamComposer).not.toMatch(/'voice\./)
  })
})
