export const VIEW_KEYS = [
  'overview',
  'growth',
  'retention',
  'engagement',
  'mood-sky',
  'features',
  'ai',
  'clients',
  'users',
  'flags',
] as const

export type ViewKey = (typeof VIEW_KEYS)[number]

export interface ViewEntry {
  key: ViewKey
  path: string
  label: string
  question: string
}

export const DEFAULT_VIEW: ViewKey = 'overview'

export const VIEWS: Record<ViewKey, ViewEntry> = {
  overview: { key: 'overview', path: '/overview', label: 'Overview', question: 'Is Tides working?' },
  growth: { key: 'growth', path: '/growth', label: 'Growth', question: 'Who is arriving?' },
  retention: {
    key: 'retention',
    path: '/retention',
    label: 'Retention',
    question: 'Who comes back?',
  },
  engagement: {
    key: 'engagement',
    path: '/engagement',
    label: 'Engagement',
    question: 'How deep does the habit go?',
  },
  'mood-sky': {
    key: 'mood-sky',
    path: '/mood-sky',
    label: 'Mood & sky',
    question: 'What did the sky hold?',
  },
  features: {
    key: 'features',
    path: '/features',
    label: 'Features',
    question: 'What have people switched on?',
  },
  ai: { key: 'ai', path: '/ai', label: 'AI & cost', question: 'What does the thinking cost?' },
  clients: {
    key: 'clients',
    path: '/clients',
    label: 'Clients',
    question: 'Which builds are people on?',
  },
  users: { key: 'users', path: '/users', label: 'Users', question: 'Who is here?' },
  flags: { key: 'flags', path: '/flags', label: 'Flags', question: 'How is production set?' },
}

export interface ViewGroup {
  label: string | null
  views: readonly ViewKey[]
}

export const VIEW_GROUPS: readonly ViewGroup[] = [
  { label: null, views: ['overview'] },
  { label: 'People', views: ['growth', 'retention', 'engagement', 'mood-sky'] },
  { label: 'Product', views: ['features', 'ai', 'clients'] },
  { label: 'Records', views: ['users', 'flags'] },
]

const normalizePath = (pathname: string): string => {
  const trimmed = pathname.replace(/\/+$/, '')
  return trimmed.length === 0 ? '/' : trimmed.toLowerCase()
}

export const viewForPath = (pathname: string): ViewKey | null => {
  const normalized = normalizePath(pathname)
  return VIEW_KEYS.find((key) => VIEWS[key].path === normalized) ?? null
}

export const canonicalPathFor = (pathname: string): string =>
  VIEWS[viewForPath(pathname) ?? DEFAULT_VIEW].path

interface ClickLike {
  button: number
  metaKey: boolean
  ctrlKey: boolean
  shiftKey: boolean
  altKey: boolean
  defaultPrevented: boolean
}

export const isPlainLeftClick = (event: ClickLike): boolean =>
  event.button === 0 &&
  !event.metaKey &&
  !event.ctrlKey &&
  !event.shiftKey &&
  !event.altKey &&
  !event.defaultPrevented
