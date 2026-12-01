import { useCallback, useState } from 'react'
import { type LayoutChangeEvent } from 'react-native'
import { useHazeClearance } from '../../../../../common/components'
import { FOOTER_PADDING_TOP, keyboardTopOf } from '../sheet-layout'

export const useComposerHazeClearance = (keyboardHeight: number, bottomInset: number) => {
  const [footerChromeTop, setFooterChromeTop] = useState<number | null>(null)

  const onFooterLayout = useCallback((event: LayoutChangeEvent) => {
    const chromeTop = event.nativeEvent.layout.height - FOOTER_PADDING_TOP
    setFooterChromeTop((previous) => (previous === chromeTop ? previous : chromeTop))
  }, [])

  useHazeClearance(keyboardHeight > 0 ? keyboardTopOf(keyboardHeight, bottomInset) : footerChromeTop)

  return onFooterLayout
}
