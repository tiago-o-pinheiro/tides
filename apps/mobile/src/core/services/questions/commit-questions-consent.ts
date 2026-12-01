import { type Models } from '@tides/models'
import { QUESTION_CONSENT_VERSION } from '../../constants/questions-versions'
import { recordQuestionsConsent } from './record-questions-consent'

// Fired and not awaited: the press that grants must never wait, spin or be told
// it failed, and the surface it is pressed on continues to the first question
// on the same frame.
//
// When it does not land the account stays `never-asked`, so the server refuses
// the answers the person then gives and the outbox drops them — which is the
// fail-closed side, and the right side for an Art. 9 ask (spec §16). It is also
// silent by design: §5.7 forbids telling the user, and §18.18 forbids an error,
// a banner or a retry. The offer recurs, so the next pass grants and keeps.
export const commitQuestionsConsent = (
  decision: Models.QuestionsConsentDecision,
): void => {
  void recordQuestionsConsent({
    decision,
    consentVersion: QUESTION_CONSENT_VERSION,
  }).catch(() => undefined)
}
