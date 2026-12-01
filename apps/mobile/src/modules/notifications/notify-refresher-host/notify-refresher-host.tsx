import { useAuth } from '../../../core/services/auth'
import { useNotifyPrefsContext } from '../notify-prefs-provider'
import { useMoonNotificationRefresher } from '../use-moon-notification-refresher'
import { usePlatformFeature } from '@tides/ui/hooks/use-platform-feature'
import type { TranslateFn } from '../../language/use-translate'
import { astrologyOn } from '../../tides/lib/astrology-on'

type NotifyRefresherHostProps = {
  t: TranslateFn
}

export const NotifyRefresherHost = ({ t }: NotifyRefresherHostProps) => {
  const { prefs, loaded, permissionGranted } = useNotifyPrefsContext()
  const { user } = useAuth()
  const astrologyEnabled = astrologyOn(user, usePlatformFeature('astrology'))
  useMoonNotificationRefresher({ prefs, permissionGranted, loaded, t, astrologyEnabled })
  return null
}
