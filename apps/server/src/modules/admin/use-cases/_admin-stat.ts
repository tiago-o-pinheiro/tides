import type { Models } from '@tides/models'

export const ADMIN_SMALL_SAMPLE_BELOW = 30

export const isSmallSample = (people: number): boolean => people < ADMIN_SMALL_SAMPLE_BELOW

export const adminStat = (value: number): Models.AdminStat => ({
  value,
  smallSample: isSmallSample(value),
})
