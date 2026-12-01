import { readFileSync } from 'node:fs'

const [tsPath, swiftPath] = process.argv.slice(2)
if (!tsPath || !swiftPath) {
  console.error('Usage: bun run compare.mjs <ts-results.json> <swift-results.json>')
  process.exit(1)
}

const ts = JSON.parse(readFileSync(tsPath, 'utf8'))
const swift = JSON.parse(readFileSync(swiftPath, 'utf8'))

const key = (r) => `${r.illumination}:${r.waxing}`
const swiftByKey = new Map(swift.map((r) => [key(r), r]))

const AREA_TOLERANCE = 0.01 // 1% — generous relative to ~0.06% observed flattening noise
const CENTROID_SIGN_MUST_MATCH_ABOVE = 0.05 // ignore near-zero centroid offsets at k≈0.5

let failures = 0

for (const tsCase of ts) {
  const swiftCase = swiftByKey.get(key(tsCase))
  if (!swiftCase) {
    console.error(`MISSING in Swift output: ${key(tsCase)}`)
    failures += 1
    continue
  }

  const areaRelError = Math.abs(tsCase.area - swiftCase.area) / tsCase.groundTruth
  const groundTruthRelErrorTs = Math.abs(tsCase.area - tsCase.groundTruth) / tsCase.groundTruth
  const groundTruthRelErrorSwift = Math.abs(swiftCase.area - swiftCase.groundTruth) / swiftCase.groundTruth

  const sideOk =
    Math.abs(tsCase.centroidXOffset) < CENTROID_SIGN_MUST_MATCH_ABOVE ||
    Math.sign(tsCase.centroidXOffset) === Math.sign(swiftCase.centroidXOffset)

  const ok = areaRelError < AREA_TOLERANCE && groundTruthRelErrorTs < AREA_TOLERANCE && groundTruthRelErrorSwift < AREA_TOLERANCE && sideOk

  const label = `illumination=${tsCase.illumination} waxing=${tsCase.waxing}`
  if (!ok) {
    failures += 1
    console.error(
      `FAIL ${label}: ts.area=${tsCase.area.toFixed(3)} swift.area=${swiftCase.area.toFixed(3)} groundTruth=${tsCase.groundTruth.toFixed(3)} ` +
        `ts.centroidXOffset=${tsCase.centroidXOffset.toFixed(3)} swift.centroidXOffset=${swiftCase.centroidXOffset.toFixed(3)}`,
    )
  } else {
    console.log(`ok   ${label}: area within ${(areaRelError * 100).toFixed(3)}%, side matches`)
  }
}

if (failures > 0) {
  console.error(`\n${failures} case(s) failed.`)
  process.exit(1)
}
console.log(`\nAll ${ts.length} cases match: MoonDisc.swift's litPath encloses the same region (area and side) as buildLitPath.`)
