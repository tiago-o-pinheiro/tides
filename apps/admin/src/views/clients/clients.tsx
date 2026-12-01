import { VIEWS } from '../../core/routing/views'
import { ViewHeader } from '../../ui/view-header'
import { BuildsPlate } from './builds-plate'
import { ClientsTiles } from './clients-tiles'

export const ClientsView = () => (
  <>
    <ViewHeader title={VIEWS.clients.label} question={VIEWS.clients.question} />
    <div className="view-body">
      <ClientsTiles />
      <BuildsPlate />
    </div>
  </>
)
