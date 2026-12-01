import { mkdir, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { buildWeeklySkySnapshot } from '@tides/insights'
import { buildWeeklySkyPrompt } from '../services/weekly-sky-image/build-weekly-sky-prompt'
import { generateWeeklySkyImage } from '../services/weekly-sky-image/openai-image-client'
import { screenWeeklySkyImage } from '../services/weekly-sky-image/screen-weekly-sky-image'
import { SKY_MOTIF_TABLE } from '../services/weekly-sky-image/sky-motif-table'
import { loadSkyStyleReferences } from '../services/weekly-sky-image/sky-style-references'

const WEEK_KEY_PATTERN = /^\d{4}-\d{2}-\d{2}$/
const GENERATION_DEADLINE_MS = 5 * 60 * 1000
const SCREEN_DEADLINE_MS = 90_000

const DEFAULT_OUT_DIR = fileURLToPath(
  new URL('../../../../.claude/design/weekly-sky-image-eval', import.meta.url),
)

const argValue = (name: string): string | undefined =>
  process.argv.find((arg) => arg.startsWith(`--${name}=`))?.slice(name.length + 3)

const hasFlag = (name: string): boolean => process.argv.includes(`--${name}`)

const rearmWeek = async (weekKey: string): Promise<void> => {
  const { prisma } = await import('../services/db/prisma')
  const { count } = await prisma.weeklySkyImage.updateMany({
    where: { weekKey, status: { in: ['failed', 'withdrawn'] } },
    data: { status: 'failed', attempts: 0, nextAttemptAt: null, lastError: null },
  })
  console.log(count === 1 ? `re-armed ${weekKey}` : `nothing to re-arm for ${weekKey}`)
  await prisma.$disconnect()
}

const main = async (): Promise<void> => {
  const weekKey = argValue('week')
  if (weekKey === undefined || !WEEK_KEY_PATTERN.test(weekKey)) {
    throw new Error('usage: --week=YYYY-MM-DD [--no-refs] [--force] [--dry] [--out=<dir>]')
  }

  const snapshot = buildWeeklySkySnapshot(weekKey)
  const prompt = buildWeeklySkyPrompt(snapshot, SKY_MOTIF_TABLE)
  console.log(JSON.stringify(snapshot))
  console.log(prompt)

  if (hasFlag('force') && !hasFlag('dry')) await rearmWeek(weekKey)

  const references = hasFlag('no-refs') ? [] : await loadSkyStyleReferences()
  const generated = await generateWeeklySkyImage({
    prompt,
    references,
    signal: AbortSignal.timeout(GENERATION_DEADLINE_MS),
  })
  if (generated === null) throw new Error('generation failed')

  const verdict = await screenWeeklySkyImage(
    generated.bytes,
    AbortSignal.timeout(SCREEN_DEADLINE_MS),
  )
  const outDir = argValue('out') ?? DEFAULT_OUT_DIR
  await mkdir(outDir, { recursive: true })
  const file = `${outDir}/${weekKey}.webp`
  await writeFile(file, generated.bytes)

  const report = JSON.stringify({
    weekKey,
    file,
    bytes: generated.bytes.byteLength,
    model: generated.model,
    references: references.length,
    verdict,
    inputTokens: generated.inputTokens,
    outputTokens: generated.outputTokens,
  })
  await writeFile(`${outDir}/${weekKey}.json`, report)
  console.log(report)
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
