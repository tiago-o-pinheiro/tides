export type ApiEnvironment = 'production' | 'local'

const LOCAL_HOSTNAMES = new Set(['localhost', '127.0.0.1', '0.0.0.0', '[::1]'])

export const environmentOf = (apiBaseUrl: string): ApiEnvironment => {
  try {
    const { hostname } = new URL(apiBaseUrl)
    return LOCAL_HOSTNAMES.has(hostname) || hostname.endsWith('.local') ? 'local' : 'production'
  } catch {
    return 'production'
  }
}

export const ENVIRONMENT_LABELS: Record<ApiEnvironment, string> = {
  production: 'Production',
  local: 'Local server',
}

export const featureOffLine = (environment: ApiEnvironment): string =>
  environment === 'production' ? 'Off in production' : 'Off on the local server'
