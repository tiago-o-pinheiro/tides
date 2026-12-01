import { VIEWS } from '../../core/routing/views'
import { DEFINITIONS } from '../../ui/definition-popover'
import { ViewHeader } from '../../ui/view-header'
import { AttentionPlate } from './attention-plate'
import { CheckInsPlate } from './check-ins-plate'
import { NewAccountsPlate } from './new-accounts-plate'
import { PeopleTiles } from './people-tiles'
import { ReadingSentence } from './reading-sentence'
import { TidesPlusMilestone } from './tides-plus-milestone'
import './overview.css'

export const OverviewView = () => (
  <>
    <ViewHeader
      title={VIEWS.overview.label}
      question={VIEWS.overview.question}
      slot="Today, the past 7 days and the past 30"
    />
    <div className="view-body overview">
      <div className="overview__reading">
        <ReadingSentence />
      </div>
      <div className="plate-grid overview__instruments">
        <TidesPlusMilestone />
        <AttentionPlate />
      </div>
      <PeopleTiles />
      <div className="plate-grid overview__weeks">
        <NewAccountsPlate />
        <CheckInsPlate />
      </div>
      <p className="view-note overview__footer">{DEFINITIONS['admin-excluded']}</p>
    </div>
  </>
)
