import { type TranslationKey } from '@tides/translations'

const MONTHS_IN_YEAR = 12

// A month standing alone takes bareMonthKey; a month inside a sentence takes
// monthWithConnectiveKey so callers do not assemble locale-specific grammar.
const BARE_MONTH_KEY: readonly TranslationKey[] = [
  'tu.natal.scene.month.0',
  'tu.natal.scene.month.1',
  'tu.natal.scene.month.2',
  'tu.natal.scene.month.3',
  'tu.natal.scene.month.4',
  'tu.natal.scene.month.5',
  'tu.natal.scene.month.6',
  'tu.natal.scene.month.7',
  'tu.natal.scene.month.8',
  'tu.natal.scene.month.9',
  'tu.natal.scene.month.10',
  'tu.natal.scene.month.11',
] as const

const MONTH_WITH_CONNECTIVE_KEY: readonly TranslationKey[] = [
  'you.natal.sky.month.0',
  'you.natal.sky.month.1',
  'you.natal.sky.month.2',
  'you.natal.sky.month.3',
  'you.natal.sky.month.4',
  'you.natal.sky.month.5',
  'you.natal.sky.month.6',
  'you.natal.sky.month.7',
  'you.natal.sky.month.8',
  'you.natal.sky.month.9',
  'you.natal.sky.month.10',
  'you.natal.sky.month.11',
] as const

const wrapMonthIndex = (monthIndex: number): number =>
  ((monthIndex % MONTHS_IN_YEAR) + MONTHS_IN_YEAR) % MONTHS_IN_YEAR

export const bareMonthKey = (monthIndex: number): TranslationKey =>
  BARE_MONTH_KEY[wrapMonthIndex(monthIndex)] ?? 'tu.natal.scene.month.0'

export const monthWithConnectiveKey = (monthIndex: number): TranslationKey =>
  MONTH_WITH_CONNECTIVE_KEY[wrapMonthIndex(monthIndex)] ?? 'you.natal.sky.month.0'
