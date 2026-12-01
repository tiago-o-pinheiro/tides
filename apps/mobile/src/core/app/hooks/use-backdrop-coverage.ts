import { useEffect, useState } from 'react'

type Options = {
  entryOpen: boolean
  youOpen: boolean
  settingsVisible: boolean
  supportOpen: boolean
  paywallOpen: boolean
  trialWelcomeVisible: boolean
  trialEndingVisible: boolean
}

export const useBackdropCoverage = ({
  entryOpen,
  youOpen,
  settingsVisible,
  supportOpen,
  paywallOpen,
  trialWelcomeVisible,
  trialEndingVisible,
}: Options) => {
  const [settingsDismissing, setSettingsDismissing] = useState(false)
  const [supportDismissing, setSupportDismissing] = useState(false)

  useEffect(() => {
    if (!settingsVisible) setSettingsDismissing(false)
  }, [settingsVisible])

  useEffect(() => {
    if (!supportOpen) setSupportDismissing(false)
  }, [supportOpen])

  const covered =
    entryOpen ||
    youOpen ||
    (settingsVisible && !settingsDismissing) ||
    (supportOpen && !supportDismissing) ||
    paywallOpen ||
    trialWelcomeVisible ||
    trialEndingVisible

  return {
    covered,
    onSettingsDismissStart: () => setSettingsDismissing(true),
    onSupportDismissStart: () => setSupportDismissing(true),
  } as const
}
