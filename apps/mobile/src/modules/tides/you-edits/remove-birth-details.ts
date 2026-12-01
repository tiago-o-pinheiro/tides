import * as Sentry from '@sentry/react-native'
import { isHttpError } from '@tides/http-client'
import { resetAstrologyLayerData } from './reset-astrology-layer-data'
import { patchMe } from './patch-me'

export const removeBirthDetails = async (): Promise<boolean> => {
  try {
    await patchMe({
      birthDate: null,
      birthTime: null,
      birthPlace: null,
      birthPlaceLat: null,
      birthPlaceLng: null,
      astrologyEnabled: false,
    })
    resetAstrologyLayerData()
    return true
  } catch (error) {
    Sentry.captureException(error instanceof Error ? error : new Error(String(error)), {
      tags: {
        operation: 'birth-data-removal',
        httpStatus: isHttpError(error) ? error.status : undefined,
      },
    })
    return false
  }
}
