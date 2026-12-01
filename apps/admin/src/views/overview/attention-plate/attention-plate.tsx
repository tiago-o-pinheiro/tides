import { useQuery } from '@tides/react-kit'
import { attentionItems } from '../../../core/attention/attention-rules'
import { joinWithAnd, capitalizeFirst } from '../../../core/format'
import { adminQueries } from '../../../core/queries'
import { VIEWS } from '../../../core/routing/views'
import { useReportSync } from '../../../core/sync/use-report-sync'
import { AttentionMark } from '../../../ui/attention-mark'
import { LoadError } from '../../../ui/load-error'
import { Plate } from '../../../ui/plate'
import { Skeleton } from '../../../ui/skeleton'
import { TextButton } from '../../../ui/text-button'
import './attention-plate.css'

export const AttentionPlate = () => {
  const pulse = useQuery(adminQueries.pulse)
  const clients = useQuery(adminQueries.clients)
  const flags = useQuery(adminQueries.flags)
  useReportSync('the overview', adminQueries.pulse.queryKey, pulse)
  useReportSync('the builds', adminQueries.clients.queryKey, clients)
  useReportSync('the flags', adminQueries.flags.queryKey, flags)

  const unchecked = [
    clients.data === undefined && clients.isError ? 'the builds' : null,
    flags.data === undefined && flags.isError ? 'the flags' : null,
  ].filter((name): name is string => name !== null)
  const items = attentionItems({ pulse: pulse.data, clients: clients.data, flags: flags.data })

  const body = (() => {
    if (pulse.data === undefined && pulse.isError) {
      return (
        <LoadError
          what="Needs attention didn't load."
          error={pulse.error}
          onRetry={() => void pulse.refetch()}
        />
      )
    }
    if (pulse.data === undefined) {
      return (
        <div className="attention-plate__ghost" aria-hidden>
          <Skeleton shape="line-long" />
          <Skeleton shape="line" />
        </div>
      )
    }
    if (items.length === 0) {
      return <p className="t-empty-attention">Nothing needs you right now.</p>
    }
    return (
      <ul className="attention-plate__list">
        {items.map((item) => (
          <li key={item.key} className="attention-plate__item">
            <AttentionMark />
            <p className="t-body attention-plate__text">{item.text}</p>
            <TextButton view={item.view}>{VIEWS[item.view].label}</TextButton>
          </li>
        ))}
      </ul>
    )
  })()

  return (
    <Plate span="narrow" title="Needs attention" busy={pulse.isLoading}>
      <div className="attention-plate">
        {body}
        {pulse.data !== undefined && (
          <p className="t-meta">
            {unchecked.length === 0
              ? 'Checked on every sync.'
              : `${capitalizeFirst(joinWithAnd(unchecked))} couldn't be checked.`}
          </p>
        )}
      </div>
    </Plate>
  )
}
