import type { Models } from '@tides/models'

export const isFlagOff = (flags: Models.AdminFlags | undefined, env: string): boolean =>
  flags?.flags.find((flag) => flag.env === env)?.effective === false
