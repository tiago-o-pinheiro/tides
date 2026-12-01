import { useEffect, useState } from 'react'
import type { TabKey } from '../../../common/components'

export const useSettingsCanvas = (tab: TabKey, settingsVisible: boolean): TabKey => {
  const [settingsCanvas, setSettingsCanvas] = useState<TabKey>(tab)

  useEffect(() => {
    if (settingsVisible) return
    setSettingsCanvas(tab)
  }, [tab, settingsVisible])

  return settingsCanvas
}
