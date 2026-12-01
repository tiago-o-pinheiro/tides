import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const ANIMATED_HOOKS = ['useAnimatedProps', 'useAnimatedStyle'] as const

const COMPONENTS_ROOT = new URL('../../', import.meta.url).pathname

const TREE_ROOTS = [
  new URL('.', import.meta.url).pathname,
  new URL('../reading-slip/', import.meta.url).pathname,
  new URL('../../tides-signature/', import.meta.url).pathname,
]

const sourceFilesUnder = (directory: string): string[] =>
  readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name)
    if (entry.isDirectory()) return sourceFilesUnder(path)
    if (entry.name.includes('.spec.')) return []
    return entry.name.endsWith('.ts') || entry.name.endsWith('.tsx') ? [path] : []
  })

const extractCallbackBodies = (source: string, hookName: string): string[] => {
  const bodies: string[] = []
  const marker = `${hookName}(`
  let searchFrom = 0
  for (;;) {
    const start = source.indexOf(marker, searchFrom)
    if (start === -1) break
    let depth = 0
    let bodyStart = -1
    let index = start + marker.length - 1
    for (; index < source.length; index++) {
      const char = source[index]
      if (char === '(') {
        depth += 1
        if (depth === 1) bodyStart = index + 1
      } else if (char === ')') {
        depth -= 1
        if (depth === 0) break
      }
    }
    bodies.push(source.slice(bodyStart, index))
    searchFrom = index + 1
  }
  return bodies
}

const CONTROL_FLOW_KEYWORDS = new Set([
  'if',
  'for',
  'while',
  'switch',
  'catch',
  'do',
  'return',
])

const bareCallsIn = (body: string): string[] => {
  const pattern = /(?<![.\w$])([A-Za-z_$][\w$]*)\s*\(/g
  const offenders: string[] = []
  for (const match of body.matchAll(pattern)) {
    const name = match[1] as string
    if (name === 'Math' || CONTROL_FLOW_KEYWORDS.has(name)) continue
    offenders.push(name)
  }
  return offenders
}

type AnimatedBody = { file: string; body: string }

const treeFiles = (): string[] => TREE_ROOTS.flatMap(sourceFilesUnder)

const animatedBodies = (): AnimatedBody[] =>
  treeFiles().flatMap((file) => {
    const source = readFileSync(file, 'utf-8')
    return ANIMATED_HOOKS.flatMap((hook) =>
      extractCallbackBodies(source, hook).map((body) => ({
        file: file.slice(COMPONENTS_ROOT.length),
        body,
      })),
    )
  })

describe('[DayWords, ReadingSlip, TidesSignature] worklet boundary', () => {
  it('Given every animated body in the tree, should call no bare identifier except a Math built-in — anything else needs its own worklet directive or must be inlined', () => {
    for (const { file, body } of animatedBodies()) {
      expect({ file, calls: bareCallsIn(body) }).toEqual({ file, calls: [] })
    }
  })

  it('Given the reading slip, should have animated bodies under the scan', () => {
    const scanned = animatedBodies().map(({ file }) => file)

    expect(scanned.some((file) => file.startsWith('day-page/reading-slip/'))).toBe(true)
  })

  it('Given every file that uses an animated hook, should have had a body extracted from it, so a broken extractor cannot pass vacuously', () => {
    const found = new Set(animatedBodies().map(({ file }) => file))
    const expected = treeFiles()
      .filter((file) => {
        const source = readFileSync(file, 'utf-8')
        return ANIMATED_HOOKS.some((hook) => source.includes(`${hook}(`))
      })
      .map((file) => file.slice(COMPONENTS_ROOT.length))

    expect(expected.length).toBeGreaterThanOrEqual(1)
    expect([...found].sort()).toEqual(expected.sort())
  })
})
