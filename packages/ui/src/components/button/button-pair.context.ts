import { createContext } from 'react'

export type ButtonPairMeasure = {
  minHeight: number
  paddingVertical: number
  lineAllowance: number
}

export const ButtonPairContext = createContext<ButtonPairMeasure | null>(null)
