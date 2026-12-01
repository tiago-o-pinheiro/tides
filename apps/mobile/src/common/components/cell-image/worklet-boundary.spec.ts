import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const ANIMATED_HOOKS = ['useAnimatedProps', 'useAnimatedStyle', 'useAnimatedScrollHandler', 'useAnimatedReaction', 'useFrameCallback'] as const
const REANIMATED_BUILTINS = new Set(['Math', 'interpolate', 'interpolateColor', 'runOnJS'])
const CONTROL_FLOW_KEYWORDS = new Set(['if', 'for', 'while', 'switch', 'catch', 'do', 'return'])

const ROOTS = [
  new URL('.', import.meta.url).pathname,
  new URL('../../../../../../packages/ui/src/components/scroll-edge-mask/', import.meta.url).pathname,
  new URL('../../../../../../packages/ui/src/hooks/', import.meta.url).pathname,
  new URL('../../../../../../packages/ui/src/components/icon-button/', import.meta.url).pathname,
  new URL('../../../../../../packages/ui/src/components/tab-bar/', import.meta.url).pathname,
  new URL('../../../../../../packages/ui/src/components/tab-bar-label/', import.meta.url).pathname,
  new URL('../../../../../../packages/ui/src/components/avatar-button/', import.meta.url).pathname,
  new URL('../../../../../../packages/ui/src/components/voice-orb/', import.meta.url).pathname,
  new URL('../../../../../../packages/ui/src/components/input-mode-control/', import.meta.url).pathname,
  new URL('../../../modules/tides/you/hooks/', import.meta.url).pathname,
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

const bareCallsIn = (body: string): string[] => {
  const pattern = /(?<![.\w$])([A-Za-z_$][\w$]*)\s*\(/g
  const offenders: string[] = []
  for (const match of body.matchAll(pattern)) {
    const name = match[1] as string
    if (REANIMATED_BUILTINS.has(name) || CONTROL_FLOW_KEYWORDS.has(name)) continue
    offenders.push(name)
  }
  return offenders
}

const animatedBodies = () =>
  ROOTS.flatMap((root) =>
    sourceFilesUnder(root).flatMap((file) => {
      const source = readFileSync(file, 'utf-8')
      return ANIMATED_HOOKS.flatMap((hook) =>
        extractCallbackBodies(source, hook).map((body) => ({ file: file.slice(root.length), body })),
      )
    }),
  )

describe('[cell-image, scroll-edge-mask, status-scrim, cover-scroll] worklet boundary', () => {
  it('Given every animated body in the cover and the scroll mask, should call no bare identifier except a Reanimated built-in', () => {
    for (const { file, body } of animatedBodies()) {
      expect({ file, calls: bareCallsIn(body) }).toEqual({ file, calls: [] })
    }
  })

  it('Given the scroll mask tree, should still contain the rest-veil worklet, so a broken extractor cannot pass vacuously', () => {
    expect(animatedBodies().map(({ file }) => file)).toContain('hooks/use-rest-veil.ts')
  })

  it('Given the chrome fill, the breath and the cover scroll handler, should still find their worklets, so none can drop out of the scan', () => {
    const files = animatedBodies().map(({ file }) => file)

    expect(files).toContain('use-chrome-fill.ts')
    expect(files).toContain('use-breath.ts')
    expect(files).toContain('use-animated-cover-scroll.ts')
  })

  it('Given the voice orb, should still find its frame callback, swell, halo and every line variant, so none can drop out of the scan', () => {
    const files = animatedBodies().map(({ file }) => file)

    expect(files).toEqual(
      expect.arrayContaining([
        'hooks/use-voice-orb-frame.ts',
        'hooks/use-orb-swell.ts',
        'hooks/use-orb-halo.ts',
        'orb-line/path-line/path-line.tsx',
        'orb-line/still-line/still-line.tsx',
        'orb-line/blend-line/blend-line.tsx',
      ]),
    )
  })

  it('Given the voice orb tree, should have every file that calls an animated hook scanned', () => {
    const orbRoot = new URL('../../../../../../packages/ui/src/components/voice-orb/', import.meta.url).pathname
    const calling = sourceFilesUnder(orbRoot)
      .filter((file) => ANIMATED_HOOKS.some((hook) => readFileSync(file, 'utf-8').includes(`${hook}(`)))
      .map((file) => file.slice(orbRoot.length))
    const scanned = new Set(animatedBodies().map(({ file }) => file))

    expect(calling.length).toBeGreaterThan(0)
    for (const file of calling) expect(scanned.has(file)).toBe(true)
  })
})
