import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { homedir, tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import type { PreviewSizeDp } from './preview-densities'

const CHROME_ENV_VAR = 'TIDES_PREVIEW_CHROME'

const PLAYWRIGHT_CACHE = join(homedir(), 'Library', 'Caches', 'ms-playwright')

const PLAYWRIGHT_BINARY_SUFFIXES = [
  join('chrome-mac-arm64', 'Google Chrome for Testing.app', 'Contents', 'MacOS', 'Google Chrome for Testing'),
  join('chrome-mac', 'Google Chrome for Testing.app', 'Contents', 'MacOS', 'Google Chrome for Testing'),
  join('chrome-linux', 'chrome'),
]

const SYSTEM_BINARIES = [
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
]

const buildNumberOf = (directoryName: string): number =>
  Number(directoryName.replace('chromium-', '')) || 0

const playwrightCandidates = (): string[] => {
  if (!existsSync(PLAYWRIGHT_CACHE)) return []
  return readdirSync(PLAYWRIGHT_CACHE)
    .filter((entry) => entry.startsWith('chromium-'))
    .sort((left, right) => buildNumberOf(right) - buildNumberOf(left))
    .flatMap((entry) => PLAYWRIGHT_BINARY_SUFFIXES.map((suffix) => join(PLAYWRIGHT_CACHE, entry, suffix)))
}

export const findChromeBinary = (): string => {
  const fromEnvironment = process.env[CHROME_ENV_VAR]
  if (fromEnvironment !== undefined && fromEnvironment.length > 0) {
    if (!existsSync(fromEnvironment)) {
      throw new Error(`[widget-previews] ${CHROME_ENV_VAR} points at "${fromEnvironment}", which does not exist.`)
    }
    return fromEnvironment
  }

  const candidates = [...playwrightCandidates(), ...SYSTEM_BINARIES]
  const found = candidates.find((candidate) => existsSync(candidate))
  if (found === undefined) {
    throw new Error(
      '[widget-previews] No Chrome binary found. Looked at:\n' +
        candidates.map((candidate) => `  ${candidate}`).join('\n') +
        `\nSet ${CHROME_ENV_VAR} to a Chrome/Chromium executable and re-run.`,
    )
  }
  return found
}

export type RasterizeInput = {
  chromeBinary: string
  html: string
  sizeDp: PreviewSizeDp
  scale: number
  outputPath: string
}

/**
 * `--force-device-scale-factor` maps one-to-one onto Android's density buckets,
 * so the same document rasterizes to every bucket without any per-density
 * layout of its own. The transparent default background is what leaves the
 * corners outside the plate's radius empty rather than white — the whole
 * symptom this asset exists to end.
 */
export const rasterizePreview = ({
  chromeBinary,
  html,
  sizeDp,
  scale,
  outputPath,
}: RasterizeInput): void => {
  const workDir = mkdtempSync(join(tmpdir(), 'tides-widget-preview-'))
  const pagePath = join(workDir, 'preview.html')
  mkdirSync(dirname(outputPath), { recursive: true })

  try {
    writeFileSync(pagePath, html)
    execFileSync(
      chromeBinary,
      [
        '--headless',
        '--disable-gpu',
        '--disable-lcd-text',
        '--font-render-hinting=none',
        '--hide-scrollbars',
        `--force-device-scale-factor=${scale}`,
        '--default-background-color=00000000',
        `--window-size=${sizeDp.width},${sizeDp.height}`,
        '--virtual-time-budget=3000',
        `--screenshot=${outputPath}`,
        `file://${pagePath}`,
      ],
      { stdio: 'pipe' },
    )
  } finally {
    rmSync(workDir, { recursive: true, force: true })
  }

  if (!existsSync(outputPath)) {
    throw new Error(`[widget-previews] Chrome produced no file at ${outputPath}.`)
  }
}
