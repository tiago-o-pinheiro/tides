import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '../../../../..')

type RailwayConfig = {
  build?: { dockerfilePath?: string }
}

const dockerfileApps = readdirSync(join(repoRoot, 'apps'), { withFileTypes: true })
  .filter((entry) => entry.isDirectory() && existsSync(join(repoRoot, 'apps', entry.name, 'Dockerfile')))
  .map((entry) => `apps/${entry.name}`)
  .sort()

const readRailwayConfig = (appPath: string): RailwayConfig =>
  JSON.parse(readFileSync(join(repoRoot, appPath, 'railway.json'), 'utf8')) as RailwayConfig

describe('[Railway service configs]', () => {
  it('Given the apps directory, should find the Dockerfile-built services', () => {
    expect(dockerfileApps).toContain('apps/server')
    expect(dockerfileApps.length).toBeGreaterThan(1)
  })

  it('Given the repo root, should not carry a railway.json', () => {
    expect(
      existsSync(join(repoRoot, 'railway.json')),
      'A root railway.json is handed to every Railway service whose config-as-code path is unset, so one ' +
        'misconfigured service silently deploys whichever app the root file names. That is how tides-admin ' +
        'spent a day deploying the API image and crash-looping on a DATABASE_URL it does not have. ' +
        'Keep each service config in its own app directory and point the service at it in the Railway dashboard.',
    ).toBe(false)
  })

  describe.each(dockerfileApps)('%s', (appPath) => {
    it('Given a Dockerfile, should ship a sibling railway.json', () => {
      expect(
        existsSync(join(repoRoot, appPath, 'railway.json')),
        `${appPath} builds from a Dockerfile but has no railway.json. Its Railway service has nothing to point ` +
          'its config-as-code path at, so it falls back to whatever config Railway can find. Add ' +
          `${appPath}/railway.json naming ${appPath}/Dockerfile.`,
      ).toBe(true)
    })

    it('Given its railway.json, should name its own Dockerfile', () => {
      const dockerfilePath = readRailwayConfig(appPath).build?.dockerfilePath

      expect(
        dockerfilePath,
        `${appPath}/railway.json builds "${dockerfilePath}" instead of its own Dockerfile. A service pointed at ` +
          'this config would deploy a different app than the directory it lives in.',
      ).toBe(`${appPath}/Dockerfile`)
    })
  })
})
