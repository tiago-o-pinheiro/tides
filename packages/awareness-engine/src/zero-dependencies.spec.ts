import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const sourceFiles = (directory: string): string[] =>
  readdirSync(directory).flatMap((name) => {
    const path = join(directory, name)
    if (statSync(path).isDirectory()) return sourceFiles(path)
    return path.endsWith('.ts') && !path.endsWith('.spec.ts') ? [path] : []
  })

describe('[zero dependencies]', () => {
  it('Given package.json, should declare no dependencies or peerDependencies', () => {
    const manifest = JSON.parse(readFileSync(join(__dirname, '..', 'package.json'), 'utf8')) as Record<string, unknown>
    expect(manifest.dependencies).toBeUndefined()
    expect(manifest.peerDependencies).toBeUndefined()
  })

  it('Given every non-spec source file, should import only relative paths', () => {
    const pattern = /(?:from\s+|import\()\s*'([^']+)'/g
    const offenders: string[] = []
    for (const file of sourceFiles(__dirname)) {
      for (const match of readFileSync(file, 'utf8').matchAll(pattern)) {
        const specifier = match[1] ?? ''
        if (!specifier.startsWith('./') && !specifier.startsWith('../')) offenders.push(`${file}: ${specifier}`)
      }
    }
    expect(offenders).toEqual([])
  })
})
