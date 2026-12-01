import { useCallback, useState } from 'react'
import { type LayoutChangeEvent } from 'react-native'

export const useWholeHeight = () => {
  const [wholeHeight, setWholeHeight] = useState<number | null>(null)

  const handleWholeLayout = useCallback((event: LayoutChangeEvent) => {
    const { height } = event.nativeEvent.layout
    setWholeHeight((current) => (current === height ? current : height))
  }, [])

  return { wholeHeight, handleWholeLayout } as const
}
