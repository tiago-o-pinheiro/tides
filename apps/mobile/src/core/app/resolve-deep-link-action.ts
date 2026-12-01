export type DeepLinkGuard = {
  authed: boolean
  entryOpen: boolean
}

export const TODAY_DEEP_LINK_HOST = 'today'

export const shouldOpenTodayFromDeepLink = (
  host: string | null,
  guard: DeepLinkGuard,
): boolean => host === TODAY_DEEP_LINK_HOST && guard.authed && !guard.entryOpen
