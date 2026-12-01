import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { beforeEach, describe, expect, it } from 'vitest'
import {
  clearCandidatePassword,
  readCandidatePassword,
  setCandidatePassword,
} from './candidate-password-hold'

const HERE = dirname(fileURLToPath(import.meta.url))
const ENTRY = resolve(HERE, 'candidate-password-hold.ts')

const STORAGE_SPECIFIERS = [
  'expo-secure-store',
  '@react-native-async-storage/async-storage',
  'expo-file-system',
  '@tides/react-kit',
]

const STORAGE_PATH_FRAGMENTS = [
  '/core/services/prefs',
  '/core/services/cache',
  '/core/services/auth/token-storage',
  '/core/services/outbox',
]

const CANDIDATE_SUFFIXES = ['', '.ts', '.tsx', '/index.ts', '/index.tsx']

const specifiersIn = (source: string): string[] => {
  const found: string[] = []
  const patterns = [
    /\bfrom\s+['"]([^'"]+)['"]/g,
    /\bimport\s+['"]([^'"]+)['"]/g,
    /\brequire\(\s*['"]([^'"]+)['"]\s*\)/g,
    /\bimport\(\s*['"]([^'"]+)['"]\s*\)/g,
  ]
  for (const pattern of patterns) {
    for (const match of source.matchAll(pattern)) found.push(match[1] as string)
  }
  return found
}

const resolveRelative = (fromFile: string, specifier: string): string | null => {
  const base = resolve(dirname(fromFile), specifier)
  for (const suffix of CANDIDATE_SUFFIXES) {
    const candidate = `${base}${suffix}`
    if (existsSync(candidate) && candidate.endsWith('.ts')) return candidate
    if (existsSync(candidate) && candidate.endsWith('.tsx')) return candidate
  }
  return null
}

const walkImportGraph = (entry: string): { files: string[]; bare: string[] } => {
  const seen = new Set<string>()
  const bare = new Set<string>()
  const queue = [entry]

  while (queue.length > 0) {
    const file = queue.pop() as string
    if (seen.has(file)) continue
    seen.add(file)
    for (const specifier of specifiersIn(readFileSync(file, 'utf8'))) {
      if (specifier.startsWith('.')) {
        const resolved = resolveRelative(file, specifier)
        if (resolved) queue.push(resolved)
        continue
      }
      bare.add(specifier)
    }
  }

  return { files: [...seen], bare: [...bare] }
}

describe('[candidatePasswordHold]', () => {
  beforeEach(() => {
    clearCandidatePassword()
  })

  it('Given the whole module graph, should reach no storage of any kind — the hold is memory or it is nothing', () => {
    const graph = walkImportGraph(ENTRY)

    expect(graph.bare.filter((name) => STORAGE_SPECIFIERS.includes(name))).toEqual([])
    expect(
      graph.files.filter((file) =>
        STORAGE_PATH_FRAGMENTS.some((fragment) => file.includes(fragment)),
      ),
    ).toEqual([])
  })

  it('Given the graph walker, should actually be able to see a storage import — otherwise the assertion above proves nothing', () => {
    const decoy = resolve(HERE, '../../../core/services/prefs/pending-email-confirmation.ts')
    const graph = walkImportGraph(decoy)

    expect(graph.bare).toContain('expo-secure-store')
  })

  it('Given a password set on Create, should hand the same password back to Confirm', () => {
    setCandidatePassword('a-long-enough-one')

    expect(readCandidatePassword()).toBe('a-long-enough-one')
  })

  it('Given a read, should leave the hold in place so a wrong code can be retyped without losing the password', () => {
    setCandidatePassword('a-long-enough-one')
    readCandidatePassword()

    expect(readCandidatePassword()).toBe('a-long-enough-one')
  })

  it('Given a clear, should leave nothing behind for the next screen to find', () => {
    setCandidatePassword('a-long-enough-one')
    clearCandidatePassword()

    expect(readCandidatePassword()).toBeNull()
  })
})
