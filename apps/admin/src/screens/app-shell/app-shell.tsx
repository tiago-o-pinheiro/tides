import { useEffect, useSyncExternalStore } from 'react'
import { useQuery } from '@tides/react-kit'
import { attentionItems, attentionViews } from '../../core/attention/attention-rules'
import { desktopMedia } from '../../core/desktop-media'
import { adminQueries } from '../../core/queries'
import { locationStore } from '../../core/routing/location-store'
import { DEFAULT_VIEW, VIEWS, canonicalPathFor, viewForPath } from '../../core/routing/views'
import { useSyncPolling } from '../../core/sync/use-sync-polling'
import { Rail } from './rail'
import { TopBar } from './top-bar'
import { ViewOutlet } from './view-outlet'
import { ViewSwitcher } from './view-switcher'
import './app-shell.css'

export const AppShell = () => {
  const pathname = useSyncExternalStore(locationStore.subscribe, locationStore.pathname)
  const isDesktop = useSyncExternalStore(desktopMedia.subscribe, desktopMedia.matches)
  const current = viewForPath(pathname) ?? DEFAULT_VIEW
  const pulse = useQuery({ ...adminQueries.pulse, enabled: false })
  const clients = useQuery({ ...adminQueries.clients, enabled: false })
  const flags = useQuery({ ...adminQueries.flags, enabled: false })
  const attention = attentionViews(
    attentionItems({ pulse: pulse.data, clients: clients.data, flags: flags.data }),
  )
  useSyncPolling()

  useEffect(() => {
    locationStore.replace(canonicalPathFor(pathname))
  }, [pathname])

  useEffect(() => {
    document.title = `${VIEWS[current].label} · Tides admin`
  }, [current])

  return (
    <div className="app-shell">
      {isDesktop && <Rail current={current} attention={attention} />}
      <div className="app-shell__main">
        <TopBar compact={!isDesktop} />
        <main className="app-shell__content">
          <ViewOutlet view={current} />
        </main>
        {!isDesktop && <ViewSwitcher current={current} attention={attention} />}
      </div>
    </div>
  )
}
