import { layout, spacing } from './spacing'

export const navBottomPad = (insetBottom: number): number =>
  Math.max(layout.tabBar.rowPaddingBottom, insetBottom + spacing[3])

export const navVeilHeight = (insetBottom: number): number =>
  layout.tabBar.veilHeight + navBottomPad(insetBottom) - layout.tabBar.rowPaddingBottom

export const navHeight = (insetBottom: number): number =>
  layout.tabBar.rowPaddingTop + layout.tabBar.targetHeight + navBottomPad(insetBottom)

export const todayBottomReserve = (insetBottom: number): number =>
  navHeight(insetBottom) + layout.tabBar.todayClearance

export const scrollBottomReserve = (insetBottom: number): number => navHeight(insetBottom)

export const ecoBottomReserve = (insetBottom: number): number => navVeilHeight(insetBottom) + spacing[3]
