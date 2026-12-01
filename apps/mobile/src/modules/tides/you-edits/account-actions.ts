
import * as Sentry from '@sentry/react-native'
import { isHttpError } from '@tides/http-client'
import { Models } from '@tides/models'
import { apiClient } from '../../../core/services/auth'

export const exportMe = async (): Promise<Models.UserExport | null> => {
  try {
    return await apiClient.get<Models.UserExport>('/me/export')
  } catch (error) {
    Sentry.captureException(new Error('Account export request failed'), {
      tags: {
        operation: 'account-export',
        phase: 'request',
        httpStatus: isHttpError(error) ? error.status : undefined,
      },
    })
    return null
  }
}

export const deleteMe = async (): Promise<boolean> => {
  try {
    await apiClient.delete('/me')
    return true
  } catch (error) {
    Sentry.captureException(error instanceof Error ? error : new Error(String(error)), {
      tags: {
        operation: 'account-deletion',
        httpStatus: isHttpError(error) ? error.status : undefined,
      },
    })
    return false
  }
}
