import { type TranslationKey } from '@tides/translations'

type DeleteCopyParams = {
  astrologyCarried: boolean
  appleHealthCarried: boolean
}

export const deleteCopyKeysFor = ({
  astrologyCarried,
  appleHealthCarried,
}: DeleteCopyParams): readonly TranslationKey[] => {
  if (astrologyCarried) return ['you.data.delete.body']
  return appleHealthCarried
    ? ['you.data.delete.body.ios', 'you.data.delete.health']
    : ['you.data.delete.body.ios']
}
