import type { Models } from '@tides/models'
import { countNoun, formatCount, numberWord } from '../format'
import type { ViewKey } from '../routing/views'
import { releasesBehind } from '../semver'

export interface AttentionItem {
  key: string
  text: string
  view: ViewKey
}

export interface AttentionSources {
  pulse: Models.AdminPulse | undefined
  clients: Models.AdminClients | undefined
  flags: Models.AdminFlags | undefined
}

export const ATTENTION_LIMIT = 4
const FALLBACK_MULTIPLE = 2
const FALLBACK_MIN_TODAY = 3
const RELEASES_BEHIND_FOR_ATTENTION = 2
const PROTECTED_FLAG = 'TIDES_PLUS_FREE_WHILE_SMALL'

const PLATFORM_NAMES: Readonly<Record<string, string>> = { ios: 'iPhone', android: 'Android' }

export const platformName = (platform: string): string => PLATFORM_NAMES[platform] ?? 'Not known'

const share = ({ canned, total }: Models.AdminFallbackTotals): number =>
  total === 0 ? 0 : canned / total

export const fallbackFires = (pulse: Models.AdminPulse): boolean => {
  const { fallbackToday, fallbackPrev7d } = pulse.attention
  return (
    fallbackToday.canned >= FALLBACK_MIN_TODAY &&
    share(fallbackToday) >= FALLBACK_MULTIPLE * share(fallbackPrev7d)
  )
}

const usuallyText = ({ canned, total }: Models.AdminFallbackTotals): string => {
  if (canned === 0) return 'Usually none.'
  return `Usually about 1 in ${formatCount(Math.round(total / canned))}.`
}

const fallbackItem = (pulse: Models.AdminPulse): AttentionItem | null => {
  if (!fallbackFires(pulse)) return null
  const { fallbackToday, fallbackPrev7d } = pulse.attention
  return {
    key: 'fallback',
    view: 'ai',
    text: `AI fell back to canned text on ${formatCount(fallbackToday.canned)} of ${formatCount(fallbackToday.total)} calls today. ${usuallyText(fallbackPrev7d)}`,
  }
}

export interface OldBuild {
  platform: string
  appVersion: string
  behind: number
  users: number
}

export const oldBuilds = (pulse: Models.AdminPulse, clients: Models.AdminClients | undefined): OldBuild[] => {
  if (clients === undefined) return []
  return pulse.attention.oldestActiveVersions.flatMap((oldest) => {
    const known = clients.rows
      .filter((row) => row.platform === oldest.platform && row.appVersion !== null)
      .map((row) => row.appVersion ?? '')
    const behind = releasesBehind(oldest.appVersion, known)
    if (behind < RELEASES_BEHIND_FOR_ATTENTION || oldest.users.value === 0) return []
    return [{ platform: oldest.platform, appVersion: oldest.appVersion, behind, users: oldest.users.value }]
  })
}

const oldBuildItems = (pulse: Models.AdminPulse, clients: Models.AdminClients | undefined): AttentionItem[] =>
  oldBuilds(pulse, clients).map((build) => ({
    key: `old-build-${build.platform}`,
    view: 'clients' as const,
    text: `${countNoun(build.users, 'person', 'people')} active in the past 30 days ${build.users === 1 ? 'is' : 'are'} still on ${platformName(build.platform)} ${build.appVersion}, ${numberWord(build.behind)} releases back.`,
  }))

const quietSignupsItem = (pulse: Models.AdminPulse): AttentionItem | null =>
  pulse.lastSevenDays.signups.current === 0
    ? { key: 'no-signups', view: 'growth', text: 'No new accounts in the past 7 days.' }
    : null

const protectedFlagItem = (flags: Models.AdminFlags | undefined): AttentionItem | null => {
  const flag = flags?.flags.find((entry) => entry.env === PROTECTED_FLAG)
  if (flag === undefined || flag.source !== 'default') return null
  return {
    key: 'protected-flag',
    view: 'flags',
    text: `${PROTECTED_FLAG} is running on its code default, ${flag.default === true ? 'On' : 'Off'}.`,
  }
}

export const attentionItems = ({ pulse, clients, flags }: AttentionSources): AttentionItem[] => {
  if (pulse === undefined) return []
  return [
    fallbackItem(pulse),
    ...oldBuildItems(pulse, clients),
    quietSignupsItem(pulse),
    protectedFlagItem(flags),
  ]
    .filter((item): item is AttentionItem => item !== null)
    .slice(0, ATTENTION_LIMIT)
}

export const attentionViews = (items: readonly AttentionItem[]): ViewKey[] => [
  ...new Set(items.map((item) => item.view)),
]
