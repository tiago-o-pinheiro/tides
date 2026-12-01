import { type Models } from '@tides/models'
import { useAuth } from '../auth'
import { LEGAL_NOTICE_VERSION } from '../../constants/legal-notice'

type TermsStanding = Pick<Models.User, 'termsAcceptedVersion' | 'termsDeclinedAt'>

export const isTermsReadOnly = (user: TermsStanding | null): boolean =>
  user !== null &&
  user.termsDeclinedAt != null &&
  user.termsAcceptedVersion !== LEGAL_NOTICE_VERSION

export const useTermsReadOnly = (): boolean => isTermsReadOnly(useAuth().user)
