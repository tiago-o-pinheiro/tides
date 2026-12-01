import { describe, it, expect } from 'vitest'
import {
  findPlaceholders,
  formatFindings,
  IOS_RELEASE_SCOPES,
  readJsonPath,
  scanForPlaceholders,
  type PreflightScope,
} from './placeholder-scan'

const scopeAt = (jsonPath: string): PreflightScope => {
  const scope = IOS_RELEASE_SCOPES.find((candidate) => candidate.jsonPath === jsonPath)
  if (!scope) throw new Error(`No iOS release scope declared for ${jsonPath}`)
  return scope
}

const APP_JSON_SCOPE = scopeAt('expo.ios.appleTeamId')
const EAS_JSON_SCOPE = scopeAt('submit.production.ios')

const appJson = (appleTeamId: unknown) => ({
  expo: {
    ios: {
      bundleIdentifier: 'com.tidesmobile.app',
      ...(appleTeamId === undefined ? {} : { appleTeamId }),
    },
  },
})

const easJson = (ios: Record<string, unknown> | undefined) => ({
  submit: { production: ios === undefined ? {} : { ios } },
})

describe('[readJsonPath]', () => {
  it('Given a nested path that exists, should return the value', () => {
    expect(readJsonPath(appJson('A1B2C3D4E5'), 'expo.ios.appleTeamId')).toBe('A1B2C3D4E5')
  })

  it('Given a path that does not exist, should return undefined rather than throw', () => {
    expect(readJsonPath(appJson(undefined), 'expo.ios.appleTeamId')).toBeUndefined()
    expect(readJsonPath({}, 'expo.ios.appleTeamId')).toBeUndefined()
  })
})

describe('[findPlaceholders]', () => {
  it('Given a nested object, should report every placeholder with its full path', () => {
    const hits = findPlaceholders(
      {
        appleId: 'tides@example.com',
        ascAppId: 'REPLACE_WITH_ASC_APP_ID',
        appleTeamId: 'REPLACE_WITH_APPLE_TEAM_ID',
      },
      'submit.production.ios',
    )

    expect(hits).toEqual([
      { jsonPath: 'submit.production.ios.ascAppId', value: 'REPLACE_WITH_ASC_APP_ID' },
      { jsonPath: 'submit.production.ios.appleTeamId', value: 'REPLACE_WITH_APPLE_TEAM_ID' },
    ])
  })

  it('Given only real values, should report nothing', () => {
    const hits = findPlaceholders(
      { appleId: 'tides@example.com', ascAppId: '6478123456', appleTeamId: 'A1B2C3D4E5' },
      'submit.production.ios',
    )

    expect(hits).toEqual([])
  })
})

describe('[scanForPlaceholders]', () => {
  it('Given a placeholder Team ID in app.json, should report it as a placeholder', () => {
    const findings = scanForPlaceholders([
      { ...APP_JSON_SCOPE, document: appJson('REPLACE_WITH_APPLE_TEAM_ID') },
    ])

    expect(findings).toHaveLength(1)
    expect(findings[0]).toMatchObject({
      file: 'apps/mobile/app.json',
      jsonPath: 'expo.ios.appleTeamId',
      problem: 'placeholder',
      value: 'REPLACE_WITH_APPLE_TEAM_ID',
    })
  })

  it('Given a real-looking Team ID, should pass', () => {
    const findings = scanForPlaceholders([
      { ...APP_JSON_SCOPE, document: appJson('A1B2C3D4E5') },
    ])

    expect(findings).toEqual([])
  })

  it('Given the key is absent entirely, should report it as missing', () => {
    const findings = scanForPlaceholders([
      { ...APP_JSON_SCOPE, document: appJson(undefined) },
    ])

    expect(findings).toHaveLength(1)
    expect(findings[0]).toMatchObject({
      jsonPath: 'expo.ios.appleTeamId',
      problem: 'missing',
    })
  })

  it('Given one placeholder among real values in the eas submit block, should report only that one', () => {
    const findings = scanForPlaceholders([
      {
        ...EAS_JSON_SCOPE,
        document: easJson({
          appleId: 'tides@example.com',
          ascAppId: 'REPLACE_WITH_ASC_APP_ID',
          appleTeamId: 'A1B2C3D4E5',
        }),
      },
    ])

    expect(findings.map((finding) => finding.jsonPath)).toEqual([
      'submit.production.ios.ascAppId',
    ])
  })

  it('Given a fully configured pair of documents, should report nothing', () => {
    const findings = scanForPlaceholders([
      { ...APP_JSON_SCOPE, document: appJson('A1B2C3D4E5') },
      {
        ...EAS_JSON_SCOPE,
        document: easJson({
          appleId: 'tides@example.com',
          ascAppId: '6478123456',
          appleTeamId: 'A1B2C3D4E5',
        }),
      },
    ])

    expect(findings).toEqual([])
  })

  it('Given the eas submit ios block is absent, should report it as missing', () => {
    const findings = scanForPlaceholders([{ ...EAS_JSON_SCOPE, document: easJson(undefined) }])

    expect(findings).toHaveLength(1)
    expect(findings[0]).toMatchObject({
      file: 'apps/mobile/eas.json',
      jsonPath: 'submit.production.ios',
      problem: 'missing',
    })
  })
})

describe('[formatFindings]', () => {
  it('Given a finding, should name the file, the JSON path and where the real value comes from', () => {
    const output = formatFindings(
      scanForPlaceholders([
        { ...APP_JSON_SCOPE, document: appJson('REPLACE_WITH_APPLE_TEAM_ID') },
      ]),
    )

    expect(output).toContain('apps/mobile/app.json')
    expect(output).toContain('expo.ios.appleTeamId')
    expect(output).toContain('REPLACE_WITH_APPLE_TEAM_ID')
    expect(output).toContain('Membership details > Team ID')
    expect(output).toContain('where the real values come from:')
    expect(output).toContain('revoke Apple sign-in')
  })
})
