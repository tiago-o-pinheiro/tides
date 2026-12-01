import { useQuery } from '@tides/react-kit'
import { formatCount, formatPct, sharePct } from '../../../core/format'
import { adminQueries } from '../../../core/queries'
import { isSmallSample } from '../../../core/sample'
import { useReportSync } from '../../../core/sync/use-report-sync'
import { StatTile, type StatState } from '../../../ui/stat-tile'
import { buildRows, platformCount } from '../build-rows'

const activeShareText = (count: number, active: number): string =>
  active === 0 ? 'No one active yet' : `${formatPct(sharePct(count, active))} of active people`

export const ClientsTiles = () => {
  const query = useQuery(adminQueries.clients)
  useReportSync('the builds', adminQueries.clients.queryKey, query)
  const { data: clients } = query
  const state: StatState = clients ? 'ready' : query.isError ? 'error' : 'loading'
  const retry = () => void query.refetch()
  const active = clients?.serverActive ?? 0
  const rows = clients ? buildRows(clients) : []
  const newest = rows.find((row) => row.behind === 0)
  const notReported = rows.find((row) => row.version === null)
  const smallSample = clients ? active > 0 && isSmallSample(active) : false
  const ios = clients ? platformCount(clients, 'ios') : 0
  const android = clients ? platformCount(clients, 'android') : 0

  return (
    <div className="stat-row" aria-label="Builds in use">
      <StatTile label="iPhone" state={state} value={formatCount(ios)} muted={ios === 0} smallSample={smallSample} sub={activeShareText(ios, active)} onRetry={retry} />
      <StatTile label="Android" state={state} value={formatCount(android)} muted={android === 0} smallSample={smallSample} sub={activeShareText(android, active)} onRetry={retry} />
      {clients && newest === undefined ? (
        <StatTile label="On the newest build" value="Not yet" muted sub="No phone has reported a build" />
      ) : (
        <StatTile
          label="On the newest build"
          state={state}
          value={formatCount(Math.round(sharePct(newest?.people ?? 0, active) ?? 0))}
          suffix="%"
          smallSample={smallSample}
          sub={newest ? `${formatCount(newest.people)} of ${formatCount(active)}, on ${newest.version ?? ''}` : null}
          onRetry={retry}
        />
      )}
      <StatTile
        label="Build not reported"
        state={state}
        value={formatCount(notReported?.people ?? 0)}
        muted={(notReported?.people ?? 0) === 0}
        sub="on a build from before reporting began"
        onRetry={retry}
      />
    </div>
  )
}
