import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '../../../../..')

const dockerfilePaths = ['apps/server/Dockerfile', 'apps/admin/Dockerfile', 'apps/web/Dockerfile']

const readWorkspacePatterns = (): string[] => {
  const rootManifest = JSON.parse(readFileSync(join(repoRoot, 'package.json'), 'utf8')) as {
    workspaces?: string[]
  }
  return rootManifest.workspaces ?? []
}

const resolveWorkspaceMembers = (patterns: string[]): string[] => {
  const members = patterns.flatMap((pattern) => {
    if (!pattern.includes('*')) return existsSync(join(repoRoot, pattern, 'package.json')) ? [pattern] : []

    const parentDirectory = pattern.slice(0, pattern.indexOf('/'))
    if (pattern !== `${parentDirectory}/*`) {
      throw new Error(
        `Unsupported workspace glob "${pattern}". This spec only understands literal paths and "<dir>/*". ` +
          'Teach it the new shape before adding the glob, or the Dockerfile guard silently stops covering it.',
      )
    }

    return readdirSync(join(repoRoot, parentDirectory), { withFileTypes: true })
      .filter((entry) => entry.isDirectory() && existsSync(join(repoRoot, parentDirectory, entry.name, 'package.json')))
      .map((entry) => `${parentDirectory}/${entry.name}`)
  })

  return [...new Set(members)].sort()
}

const readCopiedManifests = (dockerfilePath: string): string[] => {
  const dockerfile = readFileSync(join(repoRoot, dockerfilePath), 'utf8')
  const copiedManifestPattern = /^COPY\s+(\S+)\/package\.json\s/gm
  const copied = [...dockerfile.matchAll(copiedManifestPattern)]
    .map((match) => match[1])
    .filter((member): member is string => member !== undefined)
  return [...new Set(copied)].sort()
}

const workspaceMembers = resolveWorkspaceMembers(readWorkspacePatterns())

describe('[Dockerfile workspace manifests]', () => {
  it('Given the root package.json, should resolve at least the apps and packages workspaces', () => {
    expect(workspaceMembers).toContain('apps/server')
    expect(workspaceMembers.length).toBeGreaterThan(1)
  })

  describe.each(dockerfilePaths)('%s', (dockerfilePath) => {
    const copiedMembers = readCopiedManifests(dockerfilePath)

    it('Given every workspace member, should copy its package.json before the frozen install', () => {
      const notCopied = workspaceMembers.filter((member) => !copiedMembers.includes(member))

      expect(
        notCopied,
        `${dockerfilePath} does not copy the manifest of ${notCopied.join(', ')}. ` +
          `\`bun install --frozen-lockfile\` resolves a workspace graph that disagrees with bun.lock and the deploy fails. ` +
          `Add: ${notCopied.map((member) => `COPY ${member}/package.json ./${member}/`).join('  ')}`,
      ).toEqual([])
    })

    it('Given a copied manifest, should reference a workspace member that still exists', () => {
      const stale = copiedMembers.filter((member) => !workspaceMembers.includes(member))

      expect(
        stale,
        `${dockerfilePath} copies the manifest of ${stale.join(', ')}, which is no longer a workspace member. ` +
          'The COPY fails at build time. Remove the stale line(s).',
      ).toEqual([])
    })
  })
})
