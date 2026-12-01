export const PLACEHOLDER_MARKER = 'REPLACE_WITH_'

export type PreflightScope = {
  file: string
  jsonPath: string
  whereToGetIt: readonly string[]
}

export type LoadedScope = PreflightScope & { document: unknown }

export type PreflightFinding = {
  file: string
  jsonPath: string
  problem: 'placeholder' | 'missing'
  value: string
  whereToGetIt: readonly string[]
}

export const IOS_RELEASE_SCOPES: readonly PreflightScope[] = [
  {
    file: 'apps/mobile/app.json',
    jsonPath: 'expo.ios.appleTeamId',
    whereToGetIt: [
      'appleTeamId = developer.apple.com > Account > Membership details > Team ID',
      '              (10 characters, e.g. A1B2C3D4E5)',
    ],
  },
  {
    file: 'apps/mobile/eas.json',
    jsonPath: 'submit.production.ios',
    whereToGetIt: [
      'appleId     = the Apple ID email that owns the app',
      'ascAppId    = App Store Connect > the app > App Information > Apple ID (a number)',
      'appleTeamId = the same Team ID as above',
    ],
  },
]

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

export const readJsonPath = (document: unknown, jsonPath: string): unknown =>
  jsonPath.split('.').reduce<unknown>((current, key) => {
    if (!isRecord(current)) return undefined
    return current[key]
  }, document)

export type PlaceholderHit = { jsonPath: string; value: string }

export const findPlaceholders = (value: unknown, basePath: string): PlaceholderHit[] => {
  if (typeof value === 'string') {
    return value.includes(PLACEHOLDER_MARKER) ? [{ jsonPath: basePath, value }] : []
  }
  if (Array.isArray(value)) {
    return value.flatMap((item, index) => findPlaceholders(item, `${basePath}[${index}]`))
  }
  if (isRecord(value)) {
    return Object.entries(value).flatMap(([key, nested]) =>
      findPlaceholders(nested, `${basePath}.${key}`),
    )
  }
  return []
}

export const scanForPlaceholders = (scopes: readonly LoadedScope[]): PreflightFinding[] =>
  scopes.flatMap((scope): PreflightFinding[] => {
    const value = readJsonPath(scope.document, scope.jsonPath)
    if (value === undefined) {
      return [
        {
          file: scope.file,
          jsonPath: scope.jsonPath,
          problem: 'missing',
          value: '',
          whereToGetIt: scope.whereToGetIt,
        },
      ]
    }
    return findPlaceholders(value, scope.jsonPath).map((hit) => ({
      file: scope.file,
      jsonPath: hit.jsonPath,
      problem: 'placeholder',
      value: hit.value,
      whereToGetIt: scope.whereToGetIt,
    }))
  })

const describeFinding = (finding: PreflightFinding): string =>
  finding.problem === 'missing'
    ? `  ${finding.jsonPath} is absent — the iOS release cannot be submitted without it`
    : `  ${finding.jsonPath} is still the placeholder "${finding.value}"`

const fileBlock = (file: string, findings: readonly PreflightFinding[]): string[] => [
  file,
  ...findings.map(describeFinding),
  '  where the real values come from:',
  ...(findings[0]?.whereToGetIt ?? []).map((line) => `    ${line}`),
  '',
]

export const formatFindings = (findings: readonly PreflightFinding[]): string =>
  [
    'preflight:ios FAILED — the iOS release is not configured.',
    '',
    ...[...new Set(findings.map((finding) => finding.file))].flatMap((file) =>
      fileBlock(
        file,
        findings.filter((finding) => finding.file === file),
      ),
    ),
    'Until the Team ID is real, the server cannot revoke Apple sign-in when an',
    'account is deleted (APPLE_TEAM_ID / APPLE_KEY_ID / APPLE_PRIVATE_KEY come',
    'from the same Apple account, via its .p8 sign-in key), and both the privacy',
    'policy and the terms already state that revocation happens.',
    '',
  ].join('\n')
