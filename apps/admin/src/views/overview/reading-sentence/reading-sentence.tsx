import { useQuery } from '@tides/react-kit'
import { adminQueries } from '../../../core/queries'
import { useReportSync } from '../../../core/sync/use-report-sync'
import { LoadError } from '../../../ui/load-error'
import { Skeleton } from '../../../ui/skeleton'
import { readingSentence } from '../overview-text'
import './reading-sentence.css'

export const ReadingSentence = () => {
  const query = useQuery(adminQueries.pulse)
  useReportSync('the overview', adminQueries.pulse.queryKey, query)
  const { data: pulse, error, refetch } = query

  if (pulse) return <p className="t-reading reading-sentence">{readingSentence(pulse)}</p>

  if (query.isError) {
    return <LoadError what="The overview didn't load." error={error} onRetry={() => void refetch()} />
  }

  return (
    <div className="reading-sentence reading-sentence--ghost" aria-busy>
      <Skeleton shape="line-long" />
      <Skeleton shape="line" />
    </div>
  )
}
