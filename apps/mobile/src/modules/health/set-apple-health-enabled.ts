import { isAppleHealthAvailable } from './apple-health-availability'
import { writeAppleHealthEnabled } from './apple-health-pref'
import { requestStateOfMindWrite } from './healthkit-adapter'

export type SetAppleHealthResult = { enabled: boolean; failed: boolean }

type WriteAccess = { granted: boolean; failed: boolean }

const requestWriteAccess = async (): Promise<WriteAccess> => {
  if (!(await isAppleHealthAvailable())) return { granted: false, failed: true }
  try {
    return { granted: await requestStateOfMindWrite(), failed: false }
  } catch {
    return { granted: false, failed: true }
  }
}

export const setAppleHealthEnabled = async (enable: boolean): Promise<SetAppleHealthResult> => {
  if (!enable) return { enabled: await writeAppleHealthEnabled(false), failed: false }
  const { granted, failed } = await requestWriteAccess()
  return { enabled: await writeAppleHealthEnabled(granted), failed }
}
