import { describeAiSettings } from '../services/ai/ai-settings-boot-check'
import { aiSettings } from '../services/ai/config'
import { formatAiSmokeResult, runAiSmoke } from './ai-smoke-runner'

const main = async (): Promise<void> => {
  const settings = aiSettings()
  const report = describeAiSettings(settings)
  console.log(report.summary)
  for (const warning of report.warnings) console.log(warning)
  console.log('')

  const results = await runAiSmoke(settings)
  for (const result of results) console.log(formatAiSmokeResult(settings.provider, result))

  if (results.some((result) => !result.ok)) process.exitCode = 1
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
