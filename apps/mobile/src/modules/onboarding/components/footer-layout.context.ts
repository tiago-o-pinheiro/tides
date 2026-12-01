import { createContext } from 'react'
import { type LayoutChangeEvent } from 'react-native'

export const FooterLayoutContext = createContext<(event: LayoutChangeEvent) => void>(
  () => {},
)

export const FooterLayoutProvider = FooterLayoutContext.Provider
