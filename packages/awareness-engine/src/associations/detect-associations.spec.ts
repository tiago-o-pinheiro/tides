import { describe, expect, it } from 'vitest'
import { dayOfYearAngle, epochDayToDayKey, dayKeyToEpochDay } from '../local-day'
import { analyze } from '../analyze'
import { createSeededRng, type SeededRng } from '../stats/seeded-rng'
import { detectAssociations } from './detect-associations'
import type { AssociationGates, AssociationRow, AssociationTest } from './types'

const GATES: AssociationGates = { cellMinN: 8, minCells: 2, replicationMinHalfN: 10 }
const START = dayKeyToEpochDay('2025-01-01')
const DAY_COUNT = 120

const gaussian = (rng: SeededRng): number => {
  let u = 0
  while (u === 0) u = rng.next()
  const v = rng.next()
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)
}

const keyAt = (index: number): string => epochDayToDayKey(START + index)

const buildRows = (
  seedName: string,
  outcomeOf: (signal: number, index: number, rng: SeededRng) => number,
  count = DAY_COUNT,
): AssociationRow[] => {
  const rng = createSeededRng(seedName)
  return Array.from({ length: count }, (_, index) => {
    const signal = gaussian(rng)
    return { key: keyAt(index), value: signal, outcome: outcomeOf(signal, index, rng) }
  })
}

const spearmanTest = (id: string, rows: AssociationRow[], overrides: Partial<AssociationTest> = {}): AssociationTest => ({
  id,
  testKind: 'spearman',
  rows,
  minRows: 30,
  floor: 0.4,
  seasonControl: false,
  group: null,
  ...overrides,
})

const run = (tests: AssociationTest[], seed = 'seed', gates = GATES) =>
  detectAssociations({ tests, seed, splitKey: keyAt(Math.ceil(DAY_COUNT / 2)), gates })

const planted = (name: string, slope: number) =>
  buildRows(name, (signal, _index, rng) => 3 + slope * signal + 0.4 * gaussian(rng))

const modest = (name: string) => buildRows(name, (signal, _index, rng) => 3 + 0.25 * signal + 1.2 * gaussian(rng))

describe('[detectAssociations]', () => {
  it('Given a planted monotonic association, should find it with its direction and row count', () => {
    const observations = run([spearmanTest('planted', planted('planted-rows', 1.5))])
    expect(observations).toHaveLength(1)
    expect(observations[0]).toMatchObject({ test: 'planted', testKind: 'spearman', direction: 'higher' })
    expect(observations[0]!.confidence.n).toBe(DAY_COUNT)
    expect(observations[0]!.confidence.effect).toBeGreaterThan(0.4)
    expect(observations[0]!.confidence.q).toBeLessThan(0.05)
  })

  it('Given a negative association, should report the lower direction', () => {
    const observations = run([spearmanTest('inverse', planted('inverse-rows', -1.5))])
    expect(observations.map((observation) => observation.direction)).toEqual(['lower'])
  })

  it('Given pure noise, should find nothing', () => {
    const tests = ['n1', 'n2', 'n3', 'n4'].map((id) =>
      spearmanTest(id, buildRows(`noise-${id}`, (_signal, _index, rng) => 3 + gaussian(rng))),
    )
    expect(run(tests)).toEqual([])
  })

  it('Given too few rows, should find nothing', () => {
    const rows = planted('short-rows', 1.5).slice(0, 20)
    expect(run([spearmanTest('short', rows)])).toEqual([])
  })

  it('Given two tests in one group, should keep only the strongest', () => {
    const tests = [
      spearmanTest('weak', planted('group-weak', 0.9), { group: 'shared' }),
      spearmanTest('strong', planted('group-strong', 2.5), { group: 'shared' }),
    ]
    const observations = run(tests)
    expect(observations.map((observation) => observation.test)).toEqual(['strong'])
  })

  it('Given a strong test without a group, should keep it beside the group winner', () => {
    const tests = [
      spearmanTest('grouped', planted('beside-grouped', 1.5), { group: 'shared' }),
      spearmanTest('ungrouped-a', planted('beside-a', 1.5)),
      spearmanTest('ungrouped-b', planted('beside-b', 1.5)),
    ]
    expect(run(tests).map((observation) => observation.test).sort()).toEqual(['grouped', 'ungrouped-a', 'ungrouped-b'])
  })

  it('Given an association present in one half only, should drop it at replication', () => {
    const half = DAY_COUNT / 2
    const rows = buildRows('one-half', (signal, index, rng) =>
      index < half ? 3 + 2 * signal + 0.3 * gaussian(rng) : 3 + gaussian(rng),
    )
    expect(run([spearmanTest('one-half', rows)])).toEqual([])
  })

  it('Given halves too small to replicate, should drop an otherwise strong association', () => {
    const rows = planted('big-halves', 1.5)
    expect(run([spearmanTest('big-halves', rows)])).toHaveLength(1)
    expect(run([spearmanTest('big-halves', rows)], 'seed', { ...GATES, replicationMinHalfN: 70 })).toEqual([])
  })

  it('Given a seasonal confound, should drop it only when season control is on', () => {
    const rng = createSeededRng('season')
    const seasonKey = (index: number): string => epochDayToDayKey(START + 100 + index)
    const rows: AssociationRow[] = Array.from({ length: DAY_COUNT }, (_, index) => {
      const season = Math.sin(dayOfYearAngle(seasonKey(index)))
      return { key: seasonKey(index), value: season + 0.1 * gaussian(rng), outcome: 3 + 2 * season + 0.3 * gaussian(rng) }
    })
    const seasonal = (seasonControl: boolean) =>
      detectAssociations({
        tests: [spearmanTest('season', rows, { seasonControl })],
        seed: 'seed',
        splitKey: seasonKey(Math.ceil(DAY_COUNT / 2)),
        gates: GATES,
      })
    expect(seasonal(false).map((observation) => observation.test)).toEqual(['season'])
    expect(seasonal(true)).toEqual([])
  })

  it('Given a planted categorical difference, should find the oneway focus cell', () => {
    const rng = createSeededRng('oneway')
    const rows: AssociationRow[] = Array.from({ length: DAY_COUNT }, (_, index) => {
      const label = index % 3 === 0 ? 'rain' : 'dry'
      return { key: keyAt(index), value: label, outcome: (label === 'rain' ? 4 : 2) + 0.4 * gaussian(rng) }
    })
    const observations = run([
      { id: 'oneway', testKind: 'oneway', rows, minRows: 30, floor: 0.09, seasonControl: false, group: null },
    ])
    expect(observations).toHaveLength(1)
    expect(observations[0]).toMatchObject({ testKind: 'oneway', focusLabel: 'rain', direction: 'higher', detail: 'rain' })
  })

  it('Given the same inputs, should return identical observations', () => {
    const tests = [spearmanTest('repeat', planted('repeat-rows', 1.5))]
    expect(run(tests)).toEqual(run(tests))
  })

  it('Given the same rows under other ids, should draw different resampling streams', () => {
    const rows = modest('m-d')
    const pValues = ['id-a', 'id-b', 'id-c', 'id-d', 'id-e'].map(
      (id) => run([spearmanTest(id, rows, { floor: 0.1 })])[0]!.confidence.p,
    )
    expect(new Set(pValues).size).toBeGreaterThan(1)
  })

  it('Given different seeds, should draw different resampling streams', () => {
    const tests = [spearmanTest('seeded', modest('m-d'), { floor: 0.1 })]
    const pValues = ['seed-a', 'seed-b', 'seed-c', 'seed-d', 'seed-e'].map((seed) => run(tests, seed)[0]!.confidence.p)
    expect(new Set(pValues).size).toBeGreaterThan(1)
  })

  it('Given a finding, should be a statistical association observation with a formatted id', () => {
    const [observation] = run([spearmanTest('planted', planted('shape-rows', 1.5))])
    expect(observation).toMatchObject({
      id: 'association:planted:higher',
      type: 'association',
      test: 'planted',
      detail: null,
      focusLabel: null,
    })
    expect(observation!.confidence).toMatchObject({ basis: 'statistical', effectKind: 'rho', n: DAY_COUNT })
    expect(observation!.confidence.halfSplit.a).toBeGreaterThan(0)
  })

  it('Given a spearman test, should list one sample day per row in row order', () => {
    const rows = planted('evidence-rows', 1.5)
    const [observation] = run([spearmanTest('evidence', rows)])
    expect(observation!.evidence).toHaveLength(observation!.confidence.n)
    expect(observation!.evidence.every((ref) => ref.kind === 'day' && ref.role === 'sample')).toBe(true)
    expect(observation!.evidence.map((ref) => ref.id)).toEqual(rows.map((row) => row.key))
  })

  it('Given a oneway test with a thin cell, should list only the rows in kept cells and put the focus in the id', () => {
    const rng = createSeededRng('oneway-thin')
    const rows: AssociationRow[] = Array.from({ length: DAY_COUNT }, (_, index) => {
      const label = index < 3 ? 'rare' : index % 3 === 0 ? 'rain' : 'dry'
      return { key: keyAt(index), value: label, outcome: (label === 'rain' ? 4 : 2) + 0.4 * gaussian(rng) }
    })
    const [observation] = run([
      { id: 'thin', testKind: 'oneway', rows, minRows: 30, floor: 0.09, seasonControl: false, group: null },
    ])
    const keptKeys = rows.filter((row) => row.value !== 'rare').map((row) => row.key)
    expect(observation!.id).toBe('association:thin:higher:rain')
    expect(observation!.confidence).toMatchObject({ effectKind: 'epsilonSq', n: keptKeys.length })
    expect(observation!.evidence.map((ref) => ref.id)).toEqual(keptKeys)
  })

  it('Given the same inputs, should return identical observations including evidence', () => {
    const tests = [spearmanTest('again', planted('again-rows', 1.5))]
    expect(run(tests)).toStrictEqual(run(tests))
  })

  it('Given analyze, should still return only shift observations', () => {
    const events = Array.from({ length: 30 }, (_, index) => ({
      id: `e${index}`,
      at: `${keyAt(index)}T12:00:00.000Z`,
      kind: 'checkin',
      measures: { weight: index < 14 ? 1 : 3 },
    }))
    const { observations } = analyze({
      events,
      signals: [{ key: 'weight', eventKind: 'checkin', measure: 'weight', scale: { kind: 'ordinal', min: 0, max: 4 }, meaningfulDelta: 1 }],
      asOf: `${keyAt(29)}T23:00:00.000Z`,
    })
    expect(observations.every((observation) => observation.type === 'shift')).toBe(true)
  })
})
