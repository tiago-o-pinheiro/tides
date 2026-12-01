import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

/**
 * `useAnimatedStyle`/`useAnimatedProps` bodies run on the UI thread, and
 * Reanimated's babel plugin worklet-izes only the callback passed directly to
 * the hook — it does not cascade into a module-scope function that callback
 * calls out to, which throws "Tried to synchronously call a non-worklet
 * function" on-device. No render test can catch it: the standard mock for these
 * hooks invokes the callback on the JS thread and never crosses the boundary.
 * The tree is walked rather than a file list, so an animated hook added
 * anywhere under `questions/` is guarded on the day it is written.
 */

const ANIMATED_HOOKS = ['useAnimatedProps', 'useAnimatedStyle'] as const

const TREE_ROOT = new URL('.', import.meta.url).pathname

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

const animatedBodies = (): AnimatedBody[] =>
  sourceFilesUnder(TREE_ROOT).flatMap((file) => {
    const source = readFileSync(file, 'utf-8')
    return ANIMATED_HOOKS.flatMap((hook) =>
      extractCallbackBodies(source, hook).map((body) => ({
        file: file.slice(TREE_ROOT.length),
        body,
      })),
    )
  })

describe('[questions] worklet boundary', () => {
  it('Given every animated body in the tree, should call no bare identifier except a Math built-in — anything else needs its own worklet directive or must be inlined', () => {
    for (const { file, body } of animatedBodies()) {
      expect({ file, calls: bareCallsIn(body) }).toEqual({ file, calls: [] })
    }
  })

  it('Given every file that uses an animated hook, should have had a body extracted from it, so a broken extractor cannot pass vacuously', () => {
    const found = new Set(animatedBodies().map(({ file }) => file))
    const expected = sourceFilesUnder(TREE_ROOT)
      .filter((file) => {
        const source = readFileSync(file, 'utf-8')
        return ANIMATED_HOOKS.some((hook) => source.includes(`${hook}(`))
      })
      .map((file) => file.slice(TREE_ROOT.length))

    expect(expected.length).toBeGreaterThanOrEqual(1)
    expect([...found].sort()).toEqual(expected.sort())
  })
})
