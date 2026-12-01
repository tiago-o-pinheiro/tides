import { VIEWS } from '../../core/routing/views'
import { ViewHeader } from '../../ui/view-header'
import { ConsentPlate } from './consent-plate'
import { LanguagePlate } from './language-plate'
import { LensPlate } from './lens-plate'
import { OptInsPlate } from './opt-ins-plate'
import { TermsPlate } from './terms-plate'

export const FeaturesView = () => (
  <>
    <ViewHeader title={VIEWS.features.label} question={VIEWS.features.question} />
    <div className="view-body">
      <OptInsPlate />
      <div className="plate-grid">
        <ConsentPlate />
        <TermsPlate />
      </div>
      <div className="plate-grid">
        <LanguagePlate />
        <LensPlate />
      </div>
      <p className="view-note">
        Light or dark isn't counted: the choice is kept on the phone, and the server's own field is never written.
      </p>
    </div>
  </>
)
