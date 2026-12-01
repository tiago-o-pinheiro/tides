import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

/**
 * See field-canvas.spec.ts for why this checks source text rather than
 * rendering: `useAnimatedProps` runs on the UI thread, and the test mock
 * for it just calls the callback directly on the JS thread — a call to an
 * unmarked plain function is fatal on-device but invisible to any render
 * test. This file already inlines its formulas and marks both callbacks
 * 'worklet' explicitly; this test pins that so a future edit can't quietly
 * reintroduce a call to the unmarked `xAt` export.
 */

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

// JS keywords that read as `identifier(` but are control flow, not a call.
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

describe('[useWaveMorph] worklet boundary', () => {
  it("Given each useAnimatedProps body, should call no bare identifier except a Math built-in — the xAt export is inlined for exactly this reason", () => {
    const source = readFileSync(
      new URL('./use-wave-morph.ts', import.meta.url).pathname,
      'utf-8',
    )
    const bodies = extractCallbackBodies(source, 'useAnimatedProps')
    expect(bodies.length).toBe(2)

    for (const body of bodies) expect(bareCallsIn(body)).toEqual([])
  })
})
