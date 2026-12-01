import { VIEWS } from '../../core/routing/views'
import { ViewHeader } from '../../ui/view-header'
import { FlagPlates } from './flag-plates'

export const FlagsView = () => (
  <>
    <ViewHeader title={VIEWS.flags.label} question={VIEWS.flags.question} />
    <div className="view-body">
      <p className="view-intro">
        Every setting the server reads, the value it is actually running with, and where that value comes from. Keys
        and secrets are never shown here, not even whether they are set.
      </p>
      <FlagPlates />
    </div>
  </>
)
