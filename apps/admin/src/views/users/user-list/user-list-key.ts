import type { DirectoryState } from '../directory'

export const userListKey = ({ search, filter, sort, direction }: DirectoryState): string =>
  JSON.stringify([search, filter, sort, direction])
